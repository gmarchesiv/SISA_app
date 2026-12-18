import { clerkClient, getAuth } from "@clerk/express";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import type { NextFunction, Request, Response } from "express";
import {
  db,
  permisoTable,
  responsableTable,
  rolPermisoTable,
  rolTable,
} from "@workspace/db";

export interface SisaPrincipal {
  id: number;
  nombre: string;
  apellido: string;
  cargo: string;
  idCliente: number;
  idRol: number;
  rol: string;
  permissionIds: number[];
}

type PermissionRule = {
  method: string;
  path: RegExp;
  anyOf?: number[];
};

const ROUTE_PERMISSION_RULES: PermissionRule[] = [
  { method: "GET", path: /^\/me$/ },
  { method: "GET", path: /^\/ubigeo$/ },
  { method: "GET", path: /^\/participantes$/, anyOf: [1] },
  { method: "POST", path: /^\/participantes$/, anyOf: [2] },
  { method: "PATCH", path: /^\/participantes\/\d+$/, anyOf: [2] },
  { method: "DELETE", path: /^\/participantes\/\d+$/, anyOf: [2] },
  { method: "GET", path: /^\/apoderados$/, anyOf: [1] },
  { method: "POST", path: /^\/apoderados$/, anyOf: [2] },
  { method: "PATCH", path: /^\/apoderados\/\d+$/, anyOf: [2] },
  { method: "DELETE", path: /^\/apoderados\/\d+$/, anyOf: [2] },
  { method: "POST", path: /^\/casos$/, anyOf: [3] },
  { method: "GET", path: /^\/casos\/CASO-\d+$/i, anyOf: [1] },
  { method: "PATCH", path: /^\/casos\/CASO-\d+$/i, anyOf: [3] },
  {
    method: "GET",
    path: /^\/casos\/CASO-\d+\/gestiona-anemia$/i,
    anyOf: [4],
  },
  {
    method: "PUT",
    path: /^\/casos\/CASO-\d+\/gestiona-anemia$/i,
    anyOf: [4],
  },
  {
    method: "GET",
    path: /^\/casos\/CASO-\d+\/acompanamiento-anemia$/i,
    anyOf: [5],
  },
  {
    method: "GET",
    path: /^\/casos\/CASO-\d+\/acompanamiento-anemia\/\d+$/i,
    anyOf: [5],
  },
  {
    method: "PUT",
    path: /^\/casos\/CASO-\d+\/acompanamiento-anemia\/\d+$/i,
    anyOf: [5],
  },
  { method: "GET", path: /^\/responsables$/, anyOf: [3, 4, 5, 9] },
  { method: "POST", path: /^\/responsables$/, anyOf: [9] },
  { method: "PATCH", path: /^\/responsables\/\d+$/, anyOf: [9] },
  { method: "DELETE", path: /^\/responsables\/\d+$/, anyOf: [9] },
  { method: "GET", path: /^\/roles$/, anyOf: [9] },
  { method: "GET", path: /^\/clientes$/, anyOf: [9] },
  { method: "POST", path: /^\/clientes$/, anyOf: [9] },
  { method: "PATCH", path: /^\/clientes\/\d+$/, anyOf: [9] },
  { method: "DELETE", path: /^\/clientes\/\d+$/, anyOf: [9] },
  { method: "GET", path: /^\/unidades$/, anyOf: [1] },
  { method: "POST", path: /^\/unidades$/, anyOf: [9] },
  { method: "PATCH", path: /^\/unidades\/\d+$/, anyOf: [9] },
  { method: "DELETE", path: /^\/unidades\/\d+$/, anyOf: [9] },
  { method: "GET", path: /^\/establecimientos$/, anyOf: [3, 4, 5, 9] },
  { method: "POST", path: /^\/establecimientos$/, anyOf: [9] },
  { method: "PATCH", path: /^\/establecimientos\/\d+$/, anyOf: [9] },
  { method: "DELETE", path: /^\/establecimientos\/\d+$/, anyOf: [9] },
  { method: "GET", path: /^\/programas$/, anyOf: [9] },
  { method: "PATCH", path: /^\/programas\/\d+$/, anyOf: [9] },
  { method: "DELETE", path: /^\/programas\/\d+$/, anyOf: [9] },
  { method: "GET", path: /^\/campanas$/, anyOf: [9] },
  { method: "POST", path: /^\/campanas$/, anyOf: [9] },
  { method: "PATCH", path: /^\/campanas\/\d+$/, anyOf: [9] },
  { method: "DELETE", path: /^\/campanas\/\d+$/, anyOf: [9] },
];

function normalizeEmail(value: string): string {
  return value.trim().toLocaleLowerCase("en-US");
}

function getPrincipal(res: Response): SisaPrincipal | undefined {
  return res.locals.sisaPrincipal as SisaPrincipal | undefined;
}

async function linkClerkIdentity(
  req: Request,
  userId: string,
): Promise<number | null> {
  const clerkUser = await clerkClient.users.getUser(userId);
  const primaryEmail = clerkUser.emailAddresses.find(
    (email) => email.id === clerkUser.primaryEmailAddressId,
  );
  if (
    !primaryEmail ||
    primaryEmail.verification?.status !== "verified"
  ) {
    return null;
  }

  const email = normalizeEmail(primaryEmail.emailAddress);
  const matches = await db
    .select({
      id: responsableTable.id,
      clerkUserId: responsableTable.clerkUserId,
    })
    .from(responsableTable)
    .where(sql`lower(trim(${responsableTable.correo})) = ${email}`)
    .orderBy(asc(responsableTable.id))
    .limit(2);

  if (matches.length > 1) {
    req.log.error("Blocked sign-in because multiple SISA accounts share an email");
    return null;
  }

  let responsableId = matches[0]?.id ?? null;
  if (!responsableId && normalizeEmail(process.env.SISA_BOOTSTRAP_ADMIN_EMAIL ?? "") === email) {
    const [bootstrapAdmin] = await db
      .select({ id: responsableTable.id })
      .from(responsableTable)
      .where(
        and(
          eq(responsableTable.idRol, 1),
          eq(responsableTable.idCliente, 0),
          isNull(responsableTable.clerkUserId),
        ),
      )
      .orderBy(asc(responsableTable.id))
      .limit(1);
    responsableId = bootstrapAdmin?.id ?? null;
  }

  if (!responsableId) return null;

  try {
    await db
      .update(responsableTable)
      .set({ clerkUserId: userId })
      .where(
        and(
          eq(responsableTable.id, responsableId),
          isNull(responsableTable.clerkUserId),
        ),
      );
  } catch (error) {
    req.log.warn({ err: error }, "Could not link SISA user to Responsable");
  }

  const [linked] = await db
    .select({ id: responsableTable.id })
    .from(responsableTable)
    .where(eq(responsableTable.clerkUserId, userId))
    .limit(1);
  return linked?.id ?? null;
}

async function loadSisaPrincipal(
  responsableId: number,
): Promise<SisaPrincipal | null> {
  const [responsable] = await db
    .select({
      id: responsableTable.id,
      nombre: responsableTable.nombre,
      apellido: responsableTable.apellido,
      cargo: responsableTable.cargo,
      idCliente: responsableTable.idCliente,
      idRol: responsableTable.idRol,
      rol: rolTable.rol,
    })
    .from(responsableTable)
    .innerJoin(rolTable, eq(responsableTable.idRol, rolTable.id))
    .where(eq(responsableTable.id, responsableId))
    .limit(1);

  if (!responsable) return null;

  const permissions = await db
    .select({ id: permisoTable.id })
    .from(rolPermisoTable)
    .innerJoin(permisoTable, eq(rolPermisoTable.idPermiso, permisoTable.id))
    .where(eq(rolPermisoTable.idRol, responsable.idRol));

  return {
    ...responsable,
    permissionIds: permissions.map((permission) => permission.id),
  };
}

export async function requireSisaUser(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Debe iniciar sesión para continuar." });
    return;
  }

  try {
    const [linkedAccount] = await db
      .select({ id: responsableTable.id })
      .from(responsableTable)
      .where(eq(responsableTable.clerkUserId, userId))
      .limit(1);
    const responsableId =
      linkedAccount?.id ?? (await linkClerkIdentity(req, userId));

    if (!responsableId) {
      res.status(403).json({
        error:
          "Este correo no tiene una cuenta SISA autorizada. Contacte al administrador.",
      });
      return;
    }

    const principal = await loadSisaPrincipal(responsableId);
    if (!principal || principal.permissionIds.length === 0) {
      res.status(403).json({ error: "La cuenta no tiene permisos asignados." });
      return;
    }

    res.locals.sisaPrincipal = principal;
    next();
  } catch (error) {
    req.log.error({ err: error }, "Failed to authenticate SISA API request");
    res.status(503).json({ error: "No se pudo verificar la sesión." });
  }
}

export function authorizeSisaRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const rule = ROUTE_PERMISSION_RULES.find(
    (candidate) =>
      candidate.method === req.method && candidate.path.test(req.path),
  );
  if (!rule) {
    res.status(404).json({ error: "Endpoint no disponible." });
    return;
  }

  const principal = getPrincipal(res);
  if (
    !principal ||
    (rule.anyOf &&
      !rule.anyOf.some((permissionId) =>
        principal.permissionIds.includes(permissionId),
      ))
  ) {
    res.status(403).json({ error: "No tiene permiso para esta acción." });
    return;
  }

  next();
}

export function getSisaPrincipal(res: Response): SisaPrincipal | undefined {
  return getPrincipal(res);
}

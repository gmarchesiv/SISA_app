import { asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { apoderadoTable, db } from "@workspace/db";
import {
  CreateApoderadoBody,
  CreateApoderadoResponse,
  DeleteApoderadoParams,
  ListApoderadosResponse,
  UpdateApoderadoBody,
  UpdateApoderadoParams,
  UpdateApoderadoResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only SISA apoderado API outside development");
  res.status(404).json({
    error: "Apoderado API is available only in development.",
  });
  return false;
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

function apoderadoResponseShape() {
  return {
    id: apoderadoTable.id,
    nDocumento: apoderadoTable.nDocumento,
    apellidos: apoderadoTable.apellidos,
    nombres: apoderadoTable.nombres,
    telefono: apoderadoTable.telefono,
    correo: apoderadoTable.correo,
  };
}

router.get("/apoderados", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const apoderados = await db
    .select(apoderadoResponseShape())
    .from(apoderadoTable)
    .orderBy(asc(apoderadoTable.id));

  res.json(ListApoderadosResponse.parse(apoderados));
});

router.post("/apoderados", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const parsed = CreateApoderadoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos de apoderado inválidos." });
    return;
  }

  const nDocumento = parsed.data.nDocumento.trim();
  const apellidos = parsed.data.apellidos.trim();
  const nombres = parsed.data.nombres.trim();
  const telefono = parsed.data.telefono?.trim() || null;
  const correo = parsed.data.correo?.trim() || null;

  if (!nDocumento || !apellidos || !nombres) {
    res.status(400).json({ error: "Nª Documento, apellidos y nombres son obligatorios." });
    return;
  }

  try {
    const [created] = await db
      .insert(apoderadoTable)
      .values({ nDocumento, apellidos, nombres, telefono, correo })
      .returning(apoderadoResponseShape());

    res.status(201).json(CreateApoderadoResponse.parse(created));
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({
        error: "Ya existe un apoderado con ese Nª Documento.",
      });
      return;
    }
    throw error;
  }
});

router.patch("/apoderados/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = UpdateApoderadoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "ID de apoderado inválido." });
    return;
  }

  const parsed = UpdateApoderadoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos de actualización inválidos." });
    return;
  }

  const updates: Partial<typeof apoderadoTable.$inferInsert> = {};
  if (parsed.data.nDocumento !== undefined) {
    const value = parsed.data.nDocumento.trim();
    if (!value) {
      res.status(400).json({ error: "El Nª Documento no puede estar vacío." });
      return;
    }
    updates.nDocumento = value;
  }
  if (parsed.data.apellidos !== undefined) {
    const value = parsed.data.apellidos.trim();
    if (!value) {
      res.status(400).json({ error: "Los apellidos no pueden estar vacíos." });
      return;
    }
    updates.apellidos = value;
  }
  if (parsed.data.nombres !== undefined) {
    const value = parsed.data.nombres.trim();
    if (!value) {
      res.status(400).json({ error: "Los nombres no pueden estar vacíos." });
      return;
    }
    updates.nombres = value;
  }
  if (parsed.data.telefono !== undefined) {
    updates.telefono = parsed.data.telefono?.trim() || null;
  }
  if (parsed.data.correo !== undefined) {
    updates.correo = parsed.data.correo?.trim() || null;
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No se proporcionaron cambios para guardar." });
    return;
  }

  try {
    const [updated] = await db
      .update(apoderadoTable)
      .set(updates)
      .where(eq(apoderadoTable.id, params.data.id))
      .returning(apoderadoResponseShape());

    if (!updated) {
      res.status(404).json({ error: "Apoderado no encontrado." });
      return;
    }

    res.json(UpdateApoderadoResponse.parse(updated));
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({
        error: "Ya existe un apoderado con ese Nª Documento.",
      });
      return;
    }
    throw error;
  }
});

router.delete("/apoderados/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = DeleteApoderadoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "ID de apoderado inválido." });
    return;
  }

  const [deleted] = await db
    .delete(apoderadoTable)
    .where(eq(apoderadoTable.id, params.data.id))
    .returning({ id: apoderadoTable.id });

  if (!deleted) {
    res.status(404).json({ error: "Apoderado no encontrado." });
    return;
  }

  res.status(204).end();
});

export default router;

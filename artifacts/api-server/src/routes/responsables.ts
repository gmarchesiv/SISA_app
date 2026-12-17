import { asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { clienteTable, db, responsableTable } from "@workspace/db";
import {
  CreateResponsableBody,
  CreateResponsableResponse,
  DeleteResponsableParams,
  ListResponsablesResponse,
  UpdateResponsableBody,
  UpdateResponsableParams,
  UpdateResponsableResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only SISA responsable API outside development");
  res.status(404).json({
    error: "Responsable API is available only in development.",
  });
  return false;
}

router.get("/responsables", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const responsables = await db
    .select({
      id: responsableTable.id,
      idCliente: responsableTable.idCliente,
      idRol: responsableTable.idRol,
      correo: responsableTable.correo,
      nombre: responsableTable.nombre,
      apellido: responsableTable.apellido,
      cargo: responsableTable.cargo,
    })
    .from(responsableTable)
    .orderBy(asc(responsableTable.id));

  res.json(ListResponsablesResponse.parse(responsables));
});

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23503"
  );
}

async function clienteExists(idCliente: number): Promise<boolean> {
  if (idCliente === 0) return true;
  const [cliente] = await db
    .select({ id: clienteTable.id })
    .from(clienteTable)
    .where(eq(clienteTable.id, idCliente))
    .limit(1);
  return Boolean(cliente);
}

function responsableResponseShape() {
  return {
    id: responsableTable.id,
    idCliente: responsableTable.idCliente,
    idRol: responsableTable.idRol,
    correo: responsableTable.correo,
    nombre: responsableTable.nombre,
    apellido: responsableTable.apellido,
    cargo: responsableTable.cargo,
  };
}

router.post("/responsables", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const parsed = CreateResponsableBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const nombre = parsed.data.nombre.trim();
  const apellido = parsed.data.apellido.trim();
  const cargo = parsed.data.cargo.trim();
  if (!nombre || !apellido || !cargo) {
    res.status(400).json({
      error: "Nombre, apellido y cargo son obligatorios.",
    });
    return;
  }
  if (!(await clienteExists(parsed.data.idCliente))) {
    res.status(400).json({ error: "El cliente seleccionado no existe." });
    return;
  }

  try {
    const [responsable] = await db
      .insert(responsableTable)
      .values({
        nombre,
        apellido,
        cargo,
        correo: parsed.data.correo?.trim() || null,
        idCliente: parsed.data.idCliente,
        idRol: parsed.data.idRol,
      })
      .returning(responsableResponseShape());

    res.status(201).json(CreateResponsableResponse.parse(responsable));
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      res.status(409).json({ error: "El rol seleccionado no existe." });
      return;
    }

    req.log.error({ err: error }, "Failed to create responsable");
    res.status(500).json({ error: "No se pudo crear el responsable." });
  }
});

router.patch("/responsables/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = UpdateResponsableParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateResponsableBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "Debe proporcionar al menos un campo." });
    return;
  }

  const updates: Partial<typeof responsableTable.$inferInsert> = {};
  if (parsed.data.nombre !== undefined) {
    const nombre = parsed.data.nombre.trim();
    if (!nombre) {
      res.status(400).json({ error: "El nombre es obligatorio." });
      return;
    }
    updates.nombre = nombre;
  }
  if (parsed.data.apellido !== undefined) {
    const apellido = parsed.data.apellido.trim();
    if (!apellido) {
      res.status(400).json({ error: "El apellido es obligatorio." });
      return;
    }
    updates.apellido = apellido;
  }
  if (parsed.data.cargo !== undefined) {
    const cargo = parsed.data.cargo.trim();
    if (!cargo) {
      res.status(400).json({ error: "El cargo es obligatorio." });
      return;
    }
    updates.cargo = cargo;
  }
  if (parsed.data.idCliente !== undefined) {
    if (!(await clienteExists(parsed.data.idCliente))) {
      res.status(400).json({ error: "El cliente seleccionado no existe." });
      return;
    }
    updates.idCliente = parsed.data.idCliente;
  }
  if (parsed.data.idRol !== undefined) updates.idRol = parsed.data.idRol;
  if (parsed.data.correo !== undefined) {
    updates.correo =
      parsed.data.correo === null ? null : parsed.data.correo.trim() || null;
  }

  try {
    const [responsable] = await db
      .update(responsableTable)
      .set(updates)
      .where(eq(responsableTable.id, params.data.id))
      .returning(responsableResponseShape());

    if (!responsable) {
      res.status(404).json({ error: "No se encontró el responsable." });
      return;
    }

    res.json(UpdateResponsableResponse.parse(responsable));
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      res.status(409).json({ error: "El rol seleccionado no existe." });
      return;
    }

    req.log.error({ err: error }, "Failed to update responsable");
    res.status(500).json({ error: "No se pudo actualizar el responsable." });
  }
});

router.delete("/responsables/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = DeleteResponsableParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const [responsable] = await db
      .delete(responsableTable)
      .where(eq(responsableTable.id, params.data.id))
      .returning({ id: responsableTable.id });

    if (!responsable) {
      res.status(404).json({ error: "No se encontró el responsable." });
      return;
    }

    res.sendStatus(204);
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      res.status(409).json({
        error: "No se puede eliminar el responsable porque tiene registros asociados.",
      });
      return;
    }

    req.log.error({ err: error }, "Failed to delete responsable");
    res.status(500).json({ error: "No se pudo eliminar el responsable." });
  }
});

export default router;

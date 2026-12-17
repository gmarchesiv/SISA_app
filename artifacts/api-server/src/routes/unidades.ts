import { and, asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import {
  clienteTable,
  db,
  departamentoTable,
  distritoTable,
  provinciaTable,
  unidadTable,
} from "@workspace/db";
import {
  CreateUnidadBody,
  CreateUnidadResponse,
  DeleteUnidadParams,
  ListUnidadesResponse,
  UpdateUnidadBody,
  UpdateUnidadParams,
  UpdateUnidadResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only business unit API outside development");
  res
    .status(404)
    .json({ error: "Business unit API is available only in development." });
  return false;
}

async function validateReferences(input: {
  idCliente: number;
  idDepartamento: number;
  idProvincia: number;
  idDistrito: number;
}): Promise<string | null> {
  const [cliente] = await db
    .select({ id: clienteTable.id })
    .from(clienteTable)
    .where(eq(clienteTable.id, input.idCliente))
    .limit(1);
  if (!cliente) return "El cliente seleccionado no existe.";

  const [departamento] = await db
    .select({ id: departamentoTable.id })
    .from(departamentoTable)
    .where(eq(departamentoTable.id, input.idDepartamento))
    .limit(1);
  if (!departamento) return "El departamento seleccionado no existe.";

  const [provincia] = await db
    .select({ id: provinciaTable.id })
    .from(provinciaTable)
    .where(
      and(
        eq(provinciaTable.id, input.idProvincia),
        eq(provinciaTable.departamentoId, input.idDepartamento),
      ),
    )
    .limit(1);
  if (!provincia) {
    return "La provincia seleccionada no pertenece al departamento indicado.";
  }

  const [distrito] = await db
    .select({ id: distritoTable.id })
    .from(distritoTable)
    .where(
      and(
        eq(distritoTable.id, input.idDistrito),
        eq(distritoTable.provinciaId, input.idProvincia),
      ),
    )
    .limit(1);
  if (!distrito) {
    return "El distrito seleccionado no pertenece a la provincia indicada.";
  }

  return null;
}

router.get("/unidades", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const unidades = await db
    .select()
    .from(unidadTable)
    .orderBy(asc(unidadTable.id));

  res.json(ListUnidadesResponse.parse(unidades));
});

router.post("/unidades", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const parsed = CreateUnidadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const unidadNombre = parsed.data.unidad.trim();
  if (!unidadNombre) {
    res.status(400).json({ error: "El nombre de la unidad es obligatorio." });
    return;
  }

  const refError = await validateReferences(parsed.data);
  if (refError) {
    res.status(400).json({ error: refError });
    return;
  }

  const [created] = await db
    .insert(unidadTable)
    .values({
      idCliente: parsed.data.idCliente,
      unidad: unidadNombre,
      idDepartamento: parsed.data.idDepartamento,
      idProvincia: parsed.data.idProvincia,
      idDistrito: parsed.data.idDistrito,
    })
    .returning();

  res.status(201).json(CreateUnidadResponse.parse(created));
});

router.patch("/unidades/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = UpdateUnidadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateUnidadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "Debe proporcionar al menos un campo." });
    return;
  }

  const [existing] = await db
    .select()
    .from(unidadTable)
    .where(eq(unidadTable.id, params.data.id))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "No se encontró la unidad de negocio." });
    return;
  }

  const nextValues = {
    idCliente: parsed.data.idCliente ?? existing.idCliente,
    unidad:
      parsed.data.unidad !== undefined
        ? parsed.data.unidad.trim()
        : existing.unidad,
    idDepartamento: parsed.data.idDepartamento ?? existing.idDepartamento,
    idProvincia: parsed.data.idProvincia ?? existing.idProvincia,
    idDistrito: parsed.data.idDistrito ?? existing.idDistrito,
  };

  if (!nextValues.unidad) {
    res.status(400).json({ error: "El nombre de la unidad es obligatorio." });
    return;
  }

  const refError = await validateReferences(nextValues);
  if (refError) {
    res.status(400).json({ error: refError });
    return;
  }

  const [updated] = await db
    .update(unidadTable)
    .set(nextValues)
    .where(eq(unidadTable.id, params.data.id))
    .returning();

  res.json(UpdateUnidadResponse.parse(updated));
});

router.delete("/unidades/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = DeleteUnidadParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(unidadTable)
    .where(eq(unidadTable.id, params.data.id))
    .returning({ id: unidadTable.id });

  if (!deleted) {
    res.status(404).json({ error: "No se encontró la unidad de negocio." });
    return;
  }

  res.sendStatus(204);
});

export default router;

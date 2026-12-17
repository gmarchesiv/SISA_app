import { and, asc, eq, ne } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  departamentoTable,
  distritoTable,
  establecimientoTable,
  provinciaTable,
} from "@workspace/db";
import {
  CreateEstablecimientoBody,
  CreateEstablecimientoResponse,
  DeleteEstablecimientoParams,
  ListEstablecimientosResponse,
  UpdateEstablecimientoBody,
  UpdateEstablecimientoParams,
  UpdateEstablecimientoResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn(
    "Blocked development-only health facility API outside development",
  );
  res
    .status(404)
    .json({ error: "Health facility API is available only in development." });
  return false;
}

router.get("/establecimientos", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const establecimientos = await db
    .select({
      id: establecimientoTable.id,
      establecimiento: establecimientoTable.establecimiento,
      idDepartamento: establecimientoTable.idDepartamento,
      departamento: departamentoTable.nombre,
      idProvincia: establecimientoTable.idProvincia,
      provincia: provinciaTable.nombre,
      idDistrito: establecimientoTable.idDistrito,
      distrito: distritoTable.nombre,
    })
    .from(establecimientoTable)
    .innerJoin(
      departamentoTable,
      eq(establecimientoTable.idDepartamento, departamentoTable.id),
    )
    .innerJoin(
      provinciaTable,
      eq(establecimientoTable.idProvincia, provinciaTable.id),
    )
    .innerJoin(
      distritoTable,
      eq(establecimientoTable.idDistrito, distritoTable.id),
    )
    .orderBy(asc(establecimientoTable.id));

  res.json(ListEstablecimientosResponse.parse(establecimientos));
});

router.post("/establecimientos", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const parsed = CreateEstablecimientoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const nombre = parsed.data.establecimiento.trim();
  if (!nombre) {
    res.status(400).json({ error: "Ingrese el nombre del establecimiento." });
    return;
  }

  const [duplicate] = await db
    .select({ id: establecimientoTable.id })
    .from(establecimientoTable)
    .where(eq(establecimientoTable.establecimiento, nombre))
    .limit(1);
  if (duplicate) {
    res.status(409).json({ error: "El establecimiento ya está registrado." });
    return;
  }

  const [departamento] = await db
    .select({ id: departamentoTable.id, nombre: departamentoTable.nombre })
    .from(departamentoTable)
    .where(eq(departamentoTable.id, parsed.data.idDepartamento))
    .limit(1);
  if (!departamento) {
    res.status(400).json({ error: "El departamento seleccionado no existe." });
    return;
  }

  const [provincia] = await db
    .select({ id: provinciaTable.id, nombre: provinciaTable.nombre })
    .from(provinciaTable)
    .where(
      and(
        eq(provinciaTable.id, parsed.data.idProvincia),
        eq(provinciaTable.departamentoId, parsed.data.idDepartamento),
      ),
    )
    .limit(1);
  if (!provincia) {
    res.status(400).json({
      error: "La provincia seleccionada no pertenece al departamento indicado.",
    });
    return;
  }

  const [distrito] = await db
    .select({ id: distritoTable.id, nombre: distritoTable.nombre })
    .from(distritoTable)
    .where(
      and(
        eq(distritoTable.id, parsed.data.idDistrito),
        eq(distritoTable.provinciaId, parsed.data.idProvincia),
      ),
    )
    .limit(1);
  if (!distrito) {
    res.status(400).json({
      error: "El distrito seleccionado no pertenece a la provincia indicada.",
    });
    return;
  }

  const [created] = await db
    .insert(establecimientoTable)
    .values({
      establecimiento: nombre,
      idDepartamento: parsed.data.idDepartamento,
      idProvincia: parsed.data.idProvincia,
      idDistrito: parsed.data.idDistrito,
    })
    .returning();

  res.status(201).json(
    CreateEstablecimientoResponse.parse({
      id: created.id,
      establecimiento: created.establecimiento,
      idDepartamento: created.idDepartamento,
      departamento: departamento.nombre,
      idProvincia: created.idProvincia,
      provincia: provincia.nombre,
      idDistrito: created.idDistrito,
      distrito: distrito.nombre,
    }),
  );
});

router.patch("/establecimientos/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = UpdateEstablecimientoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateEstablecimientoBody.safeParse(req.body);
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
    .from(establecimientoTable)
    .where(eq(establecimientoTable.id, params.data.id))
    .limit(1);
  if (!existing) {
    res.status(404).json({ error: "No se encontró el establecimiento." });
    return;
  }

  const nextValues = {
    establecimiento:
      parsed.data.establecimiento !== undefined
        ? parsed.data.establecimiento.trim()
        : existing.establecimiento,
    idDepartamento: parsed.data.idDepartamento ?? existing.idDepartamento,
    idProvincia: parsed.data.idProvincia ?? existing.idProvincia,
    idDistrito: parsed.data.idDistrito ?? existing.idDistrito,
  };
  if (!nextValues.establecimiento) {
    res.status(400).json({ error: "Ingrese el nombre del establecimiento." });
    return;
  }

  const [duplicate] = await db
    .select({ id: establecimientoTable.id })
    .from(establecimientoTable)
    .where(
      and(
        eq(establecimientoTable.establecimiento, nextValues.establecimiento),
        ne(establecimientoTable.id, params.data.id),
      ),
    )
    .limit(1);
  if (duplicate) {
    res.status(409).json({ error: "El establecimiento ya está registrado." });
    return;
  }

  const [departamento] = await db
    .select({ id: departamentoTable.id, nombre: departamentoTable.nombre })
    .from(departamentoTable)
    .where(eq(departamentoTable.id, nextValues.idDepartamento))
    .limit(1);
  if (!departamento) {
    res.status(400).json({ error: "El departamento seleccionado no existe." });
    return;
  }

  const [provincia] = await db
    .select({ id: provinciaTable.id, nombre: provinciaTable.nombre })
    .from(provinciaTable)
    .where(
      and(
        eq(provinciaTable.id, nextValues.idProvincia),
        eq(provinciaTable.departamentoId, nextValues.idDepartamento),
      ),
    )
    .limit(1);
  if (!provincia) {
    res.status(400).json({
      error: "La provincia seleccionada no pertenece al departamento indicado.",
    });
    return;
  }

  const [distrito] = await db
    .select({ id: distritoTable.id, nombre: distritoTable.nombre })
    .from(distritoTable)
    .where(
      and(
        eq(distritoTable.id, nextValues.idDistrito),
        eq(distritoTable.provinciaId, nextValues.idProvincia),
      ),
    )
    .limit(1);
  if (!distrito) {
    res.status(400).json({
      error: "El distrito seleccionado no pertenece a la provincia indicada.",
    });
    return;
  }

  const [updated] = await db
    .update(establecimientoTable)
    .set(nextValues)
    .where(eq(establecimientoTable.id, params.data.id))
    .returning();

  res.json(
    UpdateEstablecimientoResponse.parse({
      id: updated.id,
      establecimiento: updated.establecimiento,
      idDepartamento: updated.idDepartamento,
      departamento: departamento.nombre,
      idProvincia: updated.idProvincia,
      provincia: provincia.nombre,
      idDistrito: updated.idDistrito,
      distrito: distrito.nombre,
    }),
  );
});

router.delete("/establecimientos/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = DeleteEstablecimientoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(establecimientoTable)
    .where(eq(establecimientoTable.id, params.data.id))
    .returning({ id: establecimientoTable.id });
  if (!deleted) {
    res.status(404).json({ error: "No se encontró el establecimiento." });
    return;
  }

  res.sendStatus(204);
});

export default router;

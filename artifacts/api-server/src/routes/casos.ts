import { eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, casosTable, type CasoRecord } from "@workspace/db";
import {
  CreateCasoBody,
  CreateCasoResponse,
  GetCasoByNumeroResponse,
  GetCasoByNumeroParams,
  UpdateCasoBody,
  UpdateCasoParams,
  UpdateCasoResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();


function serializeCaso(caso: CasoRecord) {
  return {
    numeroCaso: `CASO-${String(caso.numeroCaso).padStart(6, "0")}`,
    idCampana: caso.idCampana,
    nombresParticipante: caso.nombresParticipante,
    apellidosParticipante: caso.apellidosParticipante,
    fechaNacimiento: caso.fechaNacimiento,
    edad: caso.edad,
    dniParticipante: caso.dniParticipante,
    nombresApoderado: caso.nombresApoderado,
    apellidosApoderado: caso.apellidosApoderado,
    dniApoderado: caso.dniApoderado,
    telefonoApoderado: caso.telefonoApoderado,
    telefonoParticipante: caso.telefonoParticipante,
    altitudResidenciaMsnm: caso.altitudResidenciaMsnm,
    createdAt: caso.createdAt?.toISOString() ?? null,
    semanasGestacionDetecta: caso.semanasGestacionDetecta,
    clasificacionAnemiaDetecta: caso.clasificacionAnemiaDetecta,
    esGestante: caso.esGestante,
    esMenorUnAno: caso.esMenorUnAno,
    esNinosUnoDos: caso.esNinosUnoDos,
    esNinosTresCuatro: caso.esNinosTresCuatro,
    esNinosCincoOnce: caso.esNinosCincoOnce,
  };
}

router.post("/casos", async (req, res): Promise<void> => {

  const parsed = CreateCasoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [caso] = await db
    .insert(casosTable)
    .values({
      ...parsed.data,
      fechaNacimiento: parsed.data.fechaNacimiento.toISOString().slice(0, 10),
    })
    .returning();

  res.status(201).json(CreateCasoResponse.parse(serializeCaso(caso)));
});

router.get("/casos/:numeroCaso", async (req, res): Promise<void> => {

  const params = GetCasoByNumeroParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const match = /^CASO-(\d{6,})$/i.exec(params.data.numeroCaso);
  const numeroCaso = match ? Number(match[1]) : Number.NaN;
  if (
    !Number.isSafeInteger(numeroCaso) ||
    numeroCaso < 1 ||
    numeroCaso > 2_147_483_647
  ) {
    res.status(400).json({ error: "Invalid case number." });
    return;
  }

  const [caso] = await db
    .select()
    .from(casosTable)
    .where(eq(casosTable.numeroCaso, numeroCaso))
    .limit(1);

  if (!caso) {
    res.status(404).json({ error: "Case not found." });
    return;
  }

  res.json(GetCasoByNumeroResponse.parse(serializeCaso(caso)));
});

router.patch("/casos/:numeroCaso", async (req, res): Promise<void> => {

  const params = UpdateCasoParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const match = /^CASO-(\d{6,})$/i.exec(params.data.numeroCaso);
  const numeroCaso = match ? Number(match[1]) : Number.NaN;
  if (
    !Number.isSafeInteger(numeroCaso) ||
    numeroCaso < 1 ||
    numeroCaso > 2_147_483_647
  ) {
    res.status(400).json({ error: "Invalid case number." });
    return;
  }

  const parsed = UpdateCasoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "At least one case result must be provided." });
    return;
  }

  const updates: Partial<typeof casosTable.$inferInsert> = {};
  if ("semanasGestacionDetecta" in parsed.data) {
    updates.semanasGestacionDetecta = parsed.data.semanasGestacionDetecta;
  }
  if ("clasificacionAnemiaDetecta" in parsed.data) {
    updates.clasificacionAnemiaDetecta =
      parsed.data.clasificacionAnemiaDetecta;
  }

  const [caso] = await db
    .update(casosTable)
    .set(updates)
    .where(eq(casosTable.numeroCaso, numeroCaso))
    .returning();

  if (!caso) {
    res.status(404).json({ error: "Case not found." });
    return;
  }

  res.json(UpdateCasoResponse.parse(serializeCaso(caso)));
});

export default router;

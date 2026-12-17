import { asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { campanaTable, db, programaTable } from "@workspace/db";
import {
  CreateCampanaBody,
  CreateCampanaResponse,
  ListCampanasResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only campaign API outside development");
  res
    .status(404)
    .json({ error: "Campaign API is available only in development." });
  return false;
}

function isValidIsoDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

router.get("/campanas", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const campanas = await db
    .select({
      id: campanaTable.id,
      idPrograma: campanaTable.idPrograma,
      programa: programaTable.programa,
      campana: campanaTable.campana,
      fechaInicio: campanaTable.fechaInicio,
      fechaFinal: campanaTable.fechaFinal,
    })
    .from(campanaTable)
    .innerJoin(programaTable, eq(campanaTable.idPrograma, programaTable.id))
    .orderBy(asc(campanaTable.id));

  res.json(ListCampanasResponse.parse(campanas));
});

router.post("/campanas", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const parsed = CreateCampanaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const nombreCampana = parsed.data.campana.trim();
  if (!nombreCampana) {
    res.status(400).json({ error: "El nombre de la campaña es obligatorio." });
    return;
  }

  if (
    !isValidIsoDate(parsed.data.fechaInicio) ||
    !isValidIsoDate(parsed.data.fechaFinal)
  ) {
    res.status(400).json({ error: "Las fechas ingresadas no son válidas." });
    return;
  }

  if (parsed.data.fechaFinal < parsed.data.fechaInicio) {
    res.status(400).json({
      error: "La fecha final no puede ser anterior a la fecha de inicio.",
    });
    return;
  }

  const [programa] = await db
    .select({ id: programaTable.id, programa: programaTable.programa })
    .from(programaTable)
    .where(eq(programaTable.id, parsed.data.idPrograma))
    .limit(1);

  if (!programa) {
    res.status(400).json({ error: "El programa seleccionado no existe." });
    return;
  }

  const [created] = await db
    .insert(campanaTable)
    .values({
      idPrograma: parsed.data.idPrograma,
      campana: nombreCampana,
      fechaInicio: parsed.data.fechaInicio,
      fechaFinal: parsed.data.fechaFinal,
    })
    .returning();

  res.status(201).json(
    CreateCampanaResponse.parse({
      id: created.id,
      idPrograma: created.idPrograma,
      programa: programa.programa,
      campana: created.campana,
      fechaInicio: created.fechaInicio,
      fechaFinal: created.fechaFinal,
    }),
  );
});

export default router;

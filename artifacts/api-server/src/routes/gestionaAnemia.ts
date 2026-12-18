import { eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import {
  casosTable,
  db,
  gestionaAnemiaTable,
  responsableTable,
} from "@workspace/db";
import {
  GetGestionaAnemiaParams,
  GetGestionaAnemiaResponse,
  UpsertGestionaAnemiaBody,
  UpsertGestionaAnemiaParams,
  UpsertGestionaAnemiaResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const EMPTY_ANSWERS = {
  responsableId: null,
  responsableNombre: null,
  contactoLlamada: null,
  segundoContacto: null,
  asistioEstablecimiento: null,
  establecimientoDestino: null,
  responsableReceptor: null,
  fechaAtencionDestino: null,
  recibioSuplementacion: null,
  tipoSuplementacion: null,
  otroTipoSuplementacion: null,
  quienEntrega: null,
  otroQuienEntrega: null,
  fechaInicioSuplementacion: null,
  motivoNoAcudio: null,
  motivoCierreGestiona: null,
  observacionesGestiona: null,
  faseGestionaCerrada: false,
  faseAcompanaCerrada: false,
} as const;

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only Gestiona anemia API outside development");
  res
    .status(404)
    .json({ error: "Gestiona anemia API is available only in development." });
  return false;
}

function parseNumeroCaso(numeroCaso: string): number {
  return Number(numeroCaso.slice("CASO-".length));
}

async function caseExists(numeroCaso: number): Promise<boolean> {
  const [caso] = await db
    .select({ numeroCaso: casosTable.numeroCaso })
    .from(casosTable)
    .where(eq(casosTable.numeroCaso, numeroCaso))
    .limit(1);
  return Boolean(caso);
}

router.get(
  "/casos/:numeroCaso/gestiona-anemia",
  async (req, res): Promise<void> => {
    if (!isDevelopmentRequest(req, res)) return;

    const params = GetGestionaAnemiaParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const numeroCasoId = parseNumeroCaso(params.data.numeroCaso);
    if (!(await caseExists(numeroCasoId))) {
      res.status(404).json({ error: "Case not found." });
      return;
    }

    const [record] = await db
      .select({ answers: gestionaAnemiaTable.answers })
      .from(gestionaAnemiaTable)
      .where(eq(gestionaAnemiaTable.numeroCaso, numeroCasoId))
      .limit(1);

    res.json(
      GetGestionaAnemiaResponse.parse({
        numeroCaso: params.data.numeroCaso,
        existe: Boolean(record),
        ...(record?.answers ?? EMPTY_ANSWERS),
      }),
    );
  },
);

router.put(
  "/casos/:numeroCaso/gestiona-anemia",
  async (req, res): Promise<void> => {
    if (!isDevelopmentRequest(req, res)) return;

    const params = UpsertGestionaAnemiaParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const body = UpsertGestionaAnemiaBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    const numeroCasoId = parseNumeroCaso(params.data.numeroCaso);
    if (!(await caseExists(numeroCasoId))) {
      res.status(404).json({ error: "Case not found." });
      return;
    }

    if (body.data.responsableId !== null) {
      const [responsable] = await db
        .select({ id: responsableTable.id })
        .from(responsableTable)
        .where(eq(responsableTable.id, body.data.responsableId))
        .limit(1);
      if (!responsable) {
        res.status(400).json({ error: "Responsible person not found." });
        return;
      }
    }

    const [record] = await db
      .insert(gestionaAnemiaTable)
      .values({ numeroCaso: numeroCasoId, answers: body.data })
      .onConflictDoUpdate({
        target: gestionaAnemiaTable.numeroCaso,
        set: {
          answers: body.data,
          updatedAt: new Date(),
        },
      })
      .returning({ answers: gestionaAnemiaTable.answers });

    res.json(
      UpsertGestionaAnemiaResponse.parse({
        numeroCaso: params.data.numeroCaso,
        existe: true,
        ...record.answers,
      }),
    );
  },
);

export default router;

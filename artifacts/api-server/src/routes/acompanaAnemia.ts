import { and, asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import {
  acompanaAnemiaTable,
  casosTable,
  db,
} from "@workspace/db";
import {
  GetAcompanaAnemiaParams,
  GetAcompanaAnemiaResponse,
  ListAcompanaAnemiaParams,
  ListAcompanaAnemiaResponse,
  UpsertAcompanaAnemiaBody,
  UpsertAcompanaAnemiaParams,
  UpsertAcompanaAnemiaResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only Acompaña anemia API outside development");
  res
    .status(404)
    .json({ error: "Acompaña anemia API is available only in development." });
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

function serializeAnswers(
  numeroCaso: string,
  visita: number,
  answers:
    | {
        recibeTratamiento: boolean;
        medicamento: string | null;
        otroMedicamento: string | null;
      }
    | undefined,
) {
  return {
    numeroCaso,
    visita,
    recibeTratamiento: answers?.recibeTratamiento ?? null,
    medicamento: answers?.medicamento ?? null,
    otroMedicamento: answers?.otroMedicamento ?? null,
  };
}

router.get(
  "/casos/:numeroCaso/acompanamiento-anemia",
  async (req, res): Promise<void> => {
    if (!isDevelopmentRequest(req, res)) return;

    const params = ListAcompanaAnemiaParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const numeroCasoId = parseNumeroCaso(params.data.numeroCaso);
    if (!(await caseExists(numeroCasoId))) {
      res.status(404).json({ error: "Case not found." });
      return;
    }

    const savedAnswers = await db
      .select({
        visita: acompanaAnemiaTable.visita,
        recibeTratamiento: acompanaAnemiaTable.recibeTratamiento,
        medicamento: acompanaAnemiaTable.medicamento,
        otroMedicamento: acompanaAnemiaTable.otroMedicamento,
      })
      .from(acompanaAnemiaTable)
      .where(eq(acompanaAnemiaTable.numeroCaso, numeroCasoId))
      .orderBy(asc(acompanaAnemiaTable.visita));

    res.json(
      ListAcompanaAnemiaResponse.parse(
        savedAnswers.map((answers) =>
          serializeAnswers(
            params.data.numeroCaso,
            answers.visita,
            answers,
          ),
        ),
      ),
    );
  },
);

router.get(
  "/casos/:numeroCaso/acompanamiento-anemia/:visita",
  async (req, res): Promise<void> => {
    if (!isDevelopmentRequest(req, res)) return;

    const params = GetAcompanaAnemiaParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const numeroCasoId = parseNumeroCaso(params.data.numeroCaso);
    if (!(await caseExists(numeroCasoId))) {
      res.status(404).json({ error: "Case not found." });
      return;
    }

    const [answers] = await db
      .select({
        recibeTratamiento: acompanaAnemiaTable.recibeTratamiento,
        medicamento: acompanaAnemiaTable.medicamento,
        otroMedicamento: acompanaAnemiaTable.otroMedicamento,
      })
      .from(acompanaAnemiaTable)
      .where(
        and(
          eq(acompanaAnemiaTable.numeroCaso, numeroCasoId),
          eq(acompanaAnemiaTable.visita, params.data.visita),
        ),
      )
      .limit(1);

    res.json(
      GetAcompanaAnemiaResponse.parse(
        serializeAnswers(
          params.data.numeroCaso,
          params.data.visita,
          answers,
        ),
      ),
    );
  },
);

router.put(
  "/casos/:numeroCaso/acompanamiento-anemia/:visita",
  async (req, res): Promise<void> => {
    if (!isDevelopmentRequest(req, res)) return;

    const params = UpsertAcompanaAnemiaParams.safeParse(req.params);
    if (!params.success) {
      res.status(400).json({ error: params.error.message });
      return;
    }

    const body = UpsertAcompanaAnemiaBody.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: body.error.message });
      return;
    }

    if (
      (!body.data.recibeTratamiento &&
        (body.data.medicamento !== null ||
          body.data.otroMedicamento !== null)) ||
      (body.data.medicamento !== "otro" &&
        body.data.otroMedicamento !== null)
    ) {
      res.status(400).json({
        error: "Medication details do not match the treatment answer.",
      });
      return;
    }

    const numeroCasoId = parseNumeroCaso(params.data.numeroCaso);
    if (!(await caseExists(numeroCasoId))) {
      res.status(404).json({ error: "Case not found." });
      return;
    }

    const values = {
      numeroCaso: numeroCasoId,
      visita: params.data.visita,
      recibeTratamiento: body.data.recibeTratamiento,
      medicamento: body.data.medicamento,
      otroMedicamento: body.data.otroMedicamento,
    };
    const [savedAnswers] = await db
      .insert(acompanaAnemiaTable)
      .values(values)
      .onConflictDoUpdate({
        target: [acompanaAnemiaTable.numeroCaso, acompanaAnemiaTable.visita],
        set: {
          recibeTratamiento: values.recibeTratamiento,
          medicamento: values.medicamento,
          otroMedicamento: values.otroMedicamento,
          updatedAt: new Date(),
        },
      })
      .returning({
        recibeTratamiento: acompanaAnemiaTable.recibeTratamiento,
        medicamento: acompanaAnemiaTable.medicamento,
        otroMedicamento: acompanaAnemiaTable.otroMedicamento,
      });

    res.json(
      UpsertAcompanaAnemiaResponse.parse(
        serializeAnswers(
          params.data.numeroCaso,
          params.data.visita,
          savedAnswers,
        ),
      ),
    );
  },
);

export default router;

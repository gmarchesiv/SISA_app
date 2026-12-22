import { and, asc, eq, ne } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { campanaTable, db, programaTable } from "@workspace/db";
import {
  CreateProgramaBody,
  CreateProgramaResponse,
  DeleteProgramaParams,
  ListProgramasResponse,
  UpdateProgramaBody,
  UpdateProgramaParams,
  UpdateProgramaResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();


router.get("/programas", async (req, res): Promise<void> => {

  const programas = await db
    .select()
    .from(programaTable)
    .orderBy(asc(programaTable.id));

  res.json(ListProgramasResponse.parse(programas));
});

router.post("/programas", async (req, res): Promise<void> => {
  const parsed = CreateProgramaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const nombre = parsed.data.programa.trim();
  if (!nombre) {
    res.status(400).json({ error: "El nombre del programa es obligatorio." });
    return;
  }

  const [duplicate] = await db
    .select({ id: programaTable.id })
    .from(programaTable)
    .where(eq(programaTable.programa, nombre))
    .limit(1);
  if (duplicate) {
    res.status(409).json({ error: "Ya existe un programa con ese nombre." });
    return;
  }

  try {
    const [created] = await db
      .insert(programaTable)
      .values({ programa: nombre })
      .returning();

    res.status(201).json(CreateProgramaResponse.parse(created));
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({ error: "Ya existe un programa con ese nombre." });
      return;
    }
    throw error;
  }
});

router.patch("/programas/:id", async (req, res): Promise<void> => {

  const params = UpdateProgramaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProgramaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const nombre = parsed.data.programa?.trim();
  if (!nombre) {
    res.status(400).json({ error: "El nombre del programa es obligatorio." });
    return;
  }

  const [existing] = await db
    .select({ id: programaTable.id })
    .from(programaTable)
    .where(eq(programaTable.id, params.data.id))
    .limit(1);
  if (!existing) {
    res.status(404).json({ error: "No se encontró el programa." });
    return;
  }

  const [duplicate] = await db
    .select({ id: programaTable.id })
    .from(programaTable)
    .where(
      and(
        eq(programaTable.programa, nombre),
        ne(programaTable.id, params.data.id),
      ),
    )
    .limit(1);
  if (duplicate) {
    res.status(409).json({ error: "Ya existe un programa con ese nombre." });
    return;
  }

  const [updated] = await db
    .update(programaTable)
    .set({ programa: nombre })
    .where(eq(programaTable.id, params.data.id))
    .returning();

  res.json(UpdateProgramaResponse.parse(updated));
});

router.delete("/programas/:id", async (req, res): Promise<void> => {

  const params = DeleteProgramaParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select({ id: programaTable.id })
    .from(programaTable)
    .where(eq(programaTable.id, params.data.id))
    .limit(1);
  if (!existing) {
    res.status(404).json({ error: "No se encontró el programa." });
    return;
  }

  const [relatedCampaign] = await db
    .select({ id: campanaTable.id })
    .from(campanaTable)
    .where(eq(campanaTable.idPrograma, params.data.id))
    .limit(1);
  if (relatedCampaign) {
    res.status(409).json({
      error:
        "No se puede eliminar este programa porque tiene campañas asociadas.",
    });
    return;
  }

  await db.delete(programaTable).where(eq(programaTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;

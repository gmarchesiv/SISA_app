import { asc, eq } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, participanteTable } from "@workspace/db";
import {
  CreateParticipanteBody,
  CreateParticipanteResponse,
  DeleteParticipanteParams,
  ListParticipantesResponse,
  UpdateParticipanteBody,
  UpdateParticipanteParams,
  UpdateParticipanteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();


function getPgErrorCode(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? code : null;
  }
  return null;
}

function participanteResponseShape() {
  return {
    id: participanteTable.id,
    nDocumento: participanteTable.nDocumento,
    tipoDocumento: participanteTable.tipoDocumento,
    fechaNacimiento: participanteTable.fechaNacimiento,
    idApoderado: participanteTable.idApoderado,
    apellidos: participanteTable.apellidos,
    nombres: participanteTable.nombres,
    sexo: participanteTable.sexo,
    gestante: participanteTable.gestante,
    telefono: participanteTable.telefono,
    correo: participanteTable.correo,
    direccion: participanteTable.direccion,
    idDepartamento: participanteTable.idDepartamento,
    idProvincia: participanteTable.idProvincia,
    idDistrito: participanteTable.idDistrito,
    idDepartamento4m: participanteTable.idDepartamento4m,
    idProvincia4m: participanteTable.idProvincia4m,
    idDistrito4m: participanteTable.idDistrito4m,
    idUnidad: participanteTable.idUnidad,
    consentimiento: participanteTable.consentimiento,
  };
}

router.get("/participantes", async (req, res): Promise<void> => {

  const participantes = await db
    .select(participanteResponseShape())
    .from(participanteTable)
    .orderBy(asc(participanteTable.id));

  res.json(ListParticipantesResponse.parse(participantes));
});

router.post("/participantes", async (req, res): Promise<void> => {

  const parsed = CreateParticipanteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos de participante inválidos." });
    return;
  }

  const tipoDocumento = parsed.data.tipoDocumento;
  const nDocumento =
    tipoDocumento === "Sin documento"
      ? "00000000"
      : parsed.data.nDocumento.trim();
  const apellidos = parsed.data.apellidos.trim();
  const nombres = parsed.data.nombres.trim();
  const telefono = parsed.data.telefono?.trim() || null;
  const correo = parsed.data.correo?.trim() || null;
  const direccion = parsed.data.direccion?.trim() || null;

  if (!nDocumento || !apellidos || !nombres) {
    res.status(400).json({
      error: "Nª Documento, apellidos y nombres son obligatorios.",
    });
    return;
  }

  try {
    const [created] = await db
      .insert(participanteTable)
      .values({
        nDocumento,
        tipoDocumento,
        fechaNacimiento: parsed.data.fechaNacimiento,
        idApoderado: parsed.data.idApoderado,
        apellidos,
        nombres,
        sexo: parsed.data.sexo,
        gestante: parsed.data.gestante,
        consentimiento: parsed.data.consentimiento,
        telefono,
        correo,
        direccion,
        idDepartamento: parsed.data.idDepartamento ?? null,
        idProvincia: parsed.data.idProvincia ?? null,
        idDistrito: parsed.data.idDistrito ?? null,
        idDepartamento4m: parsed.data.idDepartamento ?? null,
        idProvincia4m: parsed.data.idProvincia ?? null,
        idDistrito4m: parsed.data.idDistrito ?? null,
        idUnidad: parsed.data.idUnidad ?? null,
      })
      .returning(participanteResponseShape());

    res.status(201).json(CreateParticipanteResponse.parse(created));
  } catch (error) {
    const code = getPgErrorCode(error);
    if (code === "23505") {
      res.status(409).json({
        error: "Ya existe un participante con ese Nª Documento.",
      });
      return;
    }
    if (code === "23503") {
      res.status(409).json({
        error: "La referencia seleccionada (apoderado, ubigeo o unidad) no existe.",
      });
      return;
    }
    throw error;
  }
});

router.patch("/participantes/:id", async (req, res): Promise<void> => {

  const params = UpdateParticipanteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "ID de participante inválido." });
    return;
  }

  const parsed = UpdateParticipanteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Datos de actualización inválidos." });
    return;
  }

  const [existing] = await db
    .select({ tipoDocumento: participanteTable.tipoDocumento })
    .from(participanteTable)
    .where(eq(participanteTable.id, params.data.id))
    .limit(1);
  if (!existing) {
    res.status(404).json({ error: "Participante no encontrado." });
    return;
  }

  const updates: Partial<typeof participanteTable.$inferInsert> = {};
  const tipoDocumento = parsed.data.tipoDocumento ?? existing.tipoDocumento;
  if (
    parsed.data.tipoDocumento !== undefined &&
    parsed.data.tipoDocumento !== existing.tipoDocumento &&
    parsed.data.tipoDocumento !== "Sin documento" &&
    parsed.data.nDocumento === undefined
  ) {
    res.status(400).json({
      error: "Incluya el número de documento al cambiar el tipo de documento.",
    });
    return;
  }
  if (tipoDocumento === "Sin documento") {
    updates.tipoDocumento = "Sin documento";
    updates.nDocumento = "00000000";
  } else if (parsed.data.nDocumento !== undefined) {
    const value = parsed.data.nDocumento.trim();
    if (!value) {
      res.status(400).json({ error: "El Nª Documento no puede estar vacío." });
      return;
    }
    updates.nDocumento = value;
  }
  if (parsed.data.tipoDocumento !== undefined) {
    updates.tipoDocumento = parsed.data.tipoDocumento;
  }
  if (parsed.data.fechaNacimiento !== undefined) {
    updates.fechaNacimiento = parsed.data.fechaNacimiento;
  }
  if (parsed.data.idApoderado !== undefined) {
    updates.idApoderado = parsed.data.idApoderado;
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
  if (parsed.data.sexo !== undefined) {
    updates.sexo = parsed.data.sexo;
  }
  if (parsed.data.gestante !== undefined) {
    updates.gestante = parsed.data.gestante;
  }
  if (parsed.data.consentimiento !== undefined) {
    updates.consentimiento = parsed.data.consentimiento;
  }
  if (parsed.data.telefono !== undefined) {
    updates.telefono = parsed.data.telefono?.trim() || null;
  }
  if (parsed.data.correo !== undefined) {
    updates.correo = parsed.data.correo?.trim() || null;
  }
  if (parsed.data.direccion !== undefined) {
    updates.direccion = parsed.data.direccion?.trim() || null;
  }
  if (parsed.data.idDepartamento !== undefined) {
    updates.idDepartamento = parsed.data.idDepartamento;
    updates.idDepartamento4m = parsed.data.idDepartamento;
  }
  if (parsed.data.idProvincia !== undefined) {
    updates.idProvincia = parsed.data.idProvincia;
    updates.idProvincia4m = parsed.data.idProvincia;
  }
  if (parsed.data.idDistrito !== undefined) {
    updates.idDistrito = parsed.data.idDistrito;
    updates.idDistrito4m = parsed.data.idDistrito;
  }
  if (parsed.data.idUnidad !== undefined) {
    updates.idUnidad = parsed.data.idUnidad;
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: "No se proporcionaron cambios para guardar." });
    return;
  }

  try {
    const [updated] = await db
      .update(participanteTable)
      .set(updates)
      .where(eq(participanteTable.id, params.data.id))
      .returning(participanteResponseShape());

    if (!updated) {
      res.status(404).json({ error: "Participante no encontrado." });
      return;
    }

    res.json(UpdateParticipanteResponse.parse(updated));
  } catch (error) {
    const code = getPgErrorCode(error);
    if (code === "23505") {
      res.status(409).json({
        error: "Ya existe un participante con ese Nª Documento.",
      });
      return;
    }
    if (code === "23503") {
      res.status(409).json({
        error: "La referencia seleccionada (apoderado, ubigeo o unidad) no existe.",
      });
      return;
    }
    throw error;
  }
});

router.delete("/participantes/:id", async (req, res): Promise<void> => {

  const params = DeleteParticipanteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "ID de participante inválido." });
    return;
  }

  const [deleted] = await db
    .delete(participanteTable)
    .where(eq(participanteTable.id, params.data.id))
    .returning({ id: participanteTable.id });

  if (!deleted) {
    res.status(404).json({ error: "Participante no encontrado." });
    return;
  }

  res.status(204).end();
});

export default router;

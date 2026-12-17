import { asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { clienteTable, db } from "@workspace/db";
import {
  CreateClienteBody,
  CreateClienteResponse,
  DeleteClienteParams,
  ListClientesResponse,
  UpdateClienteBody,
  UpdateClienteParams,
  UpdateClienteResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only client API outside development");
  res.status(404).json({ error: "Client API is available only in development." });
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

function sendDuplicateRuc(req: Request, res: Response): void {
  req.log.warn("Rejected client with an already registered RUC");
  res.status(409).json({ error: "Ya existe un cliente registrado con ese RUC." });
}

router.get("/clientes", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const clientes = await db
    .select()
    .from(clienteTable)
    .orderBy(asc(clienteTable.id));

  res.json(ListClientesResponse.parse(clientes));
});

router.post("/clientes", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const parsed = CreateClienteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const razonSocial = parsed.data.razonSocial.trim();
  if (!razonSocial) {
    res.status(400).json({ error: "La razón social es obligatoria." });
    return;
  }

  try {
    const [cliente] = await db
      .insert(clienteTable)
      .values({ razonSocial, ruc: parsed.data.ruc })
      .returning();

    res.status(201).json(CreateClienteResponse.parse(cliente));
  } catch (error) {
    if (isUniqueViolation(error)) {
      sendDuplicateRuc(req, res);
      return;
    }

    req.log.error({ err: error }, "Failed to create client");
    res.status(500).json({ error: "No se pudo crear el cliente." });
  }
});

router.patch("/clientes/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = UpdateClienteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateClienteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  if (Object.keys(parsed.data).length === 0) {
    res.status(400).json({ error: "Debe proporcionar al menos un campo." });
    return;
  }

  const updates: Partial<typeof clienteTable.$inferInsert> = {};
  if (parsed.data.razonSocial !== undefined) {
    const razonSocial = parsed.data.razonSocial.trim();
    if (!razonSocial) {
      res.status(400).json({ error: "La razón social es obligatoria." });
      return;
    }
    updates.razonSocial = razonSocial;
  }
  if (parsed.data.ruc !== undefined) updates.ruc = parsed.data.ruc;

  try {
    const [cliente] = await db
      .update(clienteTable)
      .set(updates)
      .where(eq(clienteTable.id, params.data.id))
      .returning();

    if (!cliente) {
      res.status(404).json({ error: "No se encontró el cliente." });
      return;
    }

    res.json(UpdateClienteResponse.parse(cliente));
  } catch (error) {
    if (isUniqueViolation(error)) {
      sendDuplicateRuc(req, res);
      return;
    }

    req.log.error({ err: error }, "Failed to update client");
    res.status(500).json({ error: "No se pudo actualizar el cliente." });
  }
});

function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23503"
  );
}

router.delete("/clientes/:id", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const params = DeleteClienteParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  try {
    const [cliente] = await db
      .delete(clienteTable)
      .where(eq(clienteTable.id, params.data.id))
      .returning({ id: clienteTable.id });

    if (!cliente) {
      res.status(404).json({ error: "No se encontró el cliente." });
      return;
    }

    res.sendStatus(204);
  } catch (error) {
    if (isForeignKeyViolation(error)) {
      res.status(409).json({
        error:
          "No se puede eliminar el cliente porque tiene unidades de negocio o responsables asociados.",
      });
      return;
    }

    req.log.error({ err: error }, "Failed to delete client");
    res.status(500).json({ error: "No se pudo eliminar el cliente." });
  }
});

export default router;

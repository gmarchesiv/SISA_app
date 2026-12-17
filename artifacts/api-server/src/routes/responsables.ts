import { asc } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { db, responsableTable } from "@workspace/db";
import { ListResponsablesResponse } from "@workspace/api-zod";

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

export default router;

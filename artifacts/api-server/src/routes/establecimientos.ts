import { asc, eq } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import {
  db,
  departamentoTable,
  distritoTable,
  establecimientoTable,
  provinciaTable,
} from "@workspace/db";
import { ListEstablecimientosResponse } from "@workspace/api-zod";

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

export default router;

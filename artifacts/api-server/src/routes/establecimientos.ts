import { asc } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { db, establecimientoTable } from "@workspace/db";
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
    .select()
    .from(establecimientoTable)
    .orderBy(asc(establecimientoTable.id));

  res.json(ListEstablecimientosResponse.parse(establecimientos));
});

export default router;

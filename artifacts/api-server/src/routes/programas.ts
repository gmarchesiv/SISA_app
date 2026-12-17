import { asc } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { db, programaTable } from "@workspace/db";
import { ListProgramasResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only program API outside development");
  res.status(404).json({ error: "Program API is available only in development." });
  return false;
}

router.get("/programas", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const programas = await db
    .select()
    .from(programaTable)
    .orderBy(asc(programaTable.id));

  res.json(ListProgramasResponse.parse(programas));
});

export default router;

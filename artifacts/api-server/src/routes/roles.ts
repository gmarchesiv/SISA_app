import { asc } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";
import { db, rolTable } from "@workspace/db";
import { ListRolesResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function isDevelopmentRequest(req: Request, res: Response): boolean {
  if (process.env.NODE_ENV === "development") return true;

  req.log.warn("Blocked development-only role API outside development");
  res.status(404).json({ error: "Role API is available only in development." });
  return false;
}

router.get("/roles", async (req, res): Promise<void> => {
  if (!isDevelopmentRequest(req, res)) return;

  const roles = await db.select().from(rolTable).orderBy(asc(rolTable.id));
  res.json(ListRolesResponse.parse(roles));
});

export default router;

import { asc } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { db, rolTable } from "@workspace/db";
import { ListRolesResponse } from "@workspace/api-zod";

const router: IRouter = Router();


router.get("/roles", async (req, res): Promise<void> => {

  const roles = await db.select().from(rolTable).orderBy(asc(rolTable.id));
  res.json(ListRolesResponse.parse(roles));
});

export default router;

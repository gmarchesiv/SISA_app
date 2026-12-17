import { asc } from "drizzle-orm";
import { Router, type IRouter } from "express";
import {
  db,
  departamentoTable,
  distritoTable,
  provinciaTable,
} from "@workspace/db";
import { ListUbigeoCatalogosResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ubigeo", async (_req, res): Promise<void> => {
  const [departamentos, provincias, distritos] = await Promise.all([
    db.select().from(departamentoTable).orderBy(asc(departamentoTable.id)),
    db.select().from(provinciaTable).orderBy(asc(provinciaTable.id)),
    db.select().from(distritoTable).orderBy(asc(distritoTable.id)),
  ]);

  res.json(
    ListUbigeoCatalogosResponse.parse({
      departamentos,
      provincias,
      distritos,
    }),
  );
});

export default router;

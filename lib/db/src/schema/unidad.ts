import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { clienteTable } from "./cliente";
import { departamentoTable } from "./departamento";
import { distritoTable } from "./distrito";
import { provinciaTable } from "./provincia";

export const unidadTable = pgTable("Unidad", {
  id: serial("id").primaryKey(),
  idCliente: integer("id_cliente")
    .notNull()
    .references(() => clienteTable.id),
  unidad: text("unidad").notNull(),
  idDepartamento: integer("id_departamento")
    .notNull()
    .references(() => departamentoTable.id),
  idProvincia: integer("id_provincia")
    .notNull()
    .references(() => provinciaTable.id),
  idDistrito: integer("id_distrito")
    .notNull()
    .references(() => distritoTable.id),
});

export const insertUnidadSchema = createInsertSchema(unidadTable).omit({
  id: true,
});

export type InsertUnidad = typeof unidadTable.$inferInsert;
export type UnidadRecord = typeof unidadTable.$inferSelect;

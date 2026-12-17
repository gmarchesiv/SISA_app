import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { departamentoTable } from "./departamento";
import { distritoTable } from "./distrito";
import { provinciaTable } from "./provincia";

export const establecimientoTable = pgTable("Establecimiento", {
  id: serial("id").primaryKey(),
  establecimiento: text("establecimiento").notNull().unique(),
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

export const insertEstablecimientoSchema = createInsertSchema(
  establecimientoTable,
).omit({
  id: true,
});

export type InsertEstablecimiento = typeof establecimientoTable.$inferInsert;
export type EstablecimientoRecord = typeof establecimientoTable.$inferSelect;

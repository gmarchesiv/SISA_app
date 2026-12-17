import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, serial, text, unique } from "drizzle-orm/pg-core";
import { departamentoTable } from "./departamento";

export const provinciaTable = pgTable(
  "Provincia",
  {
    id: serial("id").primaryKey(),
    departamentoId: integer("departamento_id")
      .notNull()
      .references(() => departamentoTable.id),
    nombre: text("nombre").notNull(),
  },
  (table) => [
    unique("provincia_departamento_nombre_unique").on(
      table.departamentoId,
      table.nombre,
    ),
  ],
);

export const insertProvinciaSchema = createInsertSchema(provinciaTable).omit({
  id: true,
});

export type InsertProvincia = typeof provinciaTable.$inferInsert;
export type ProvinciaRecord = typeof provinciaTable.$inferSelect;

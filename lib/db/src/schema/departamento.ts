import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const departamentoTable = pgTable("Departamento", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull().unique(),
});

export const insertDepartamentoSchema = createInsertSchema(
  departamentoTable,
).omit({ id: true });

export type InsertDepartamento = typeof departamentoTable.$inferInsert;
export type DepartamentoRecord = typeof departamentoTable.$inferSelect;

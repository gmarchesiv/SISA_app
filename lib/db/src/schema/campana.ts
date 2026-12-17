import { createInsertSchema } from "drizzle-zod";
import { date, integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { programaTable } from "./programa";

export const campanaTable = pgTable("Campaña", {
  id: serial("id").primaryKey(),
  idPrograma: integer("id_programa")
    .notNull()
    .references(() => programaTable.id),
  campana: text("campana").notNull(),
  fechaInicio: date("fecha_inicio", { mode: "string" }).notNull(),
  fechaFinal: date("fecha_final", { mode: "string" }).notNull(),
});

export const insertCampanaSchema = createInsertSchema(campanaTable).omit({
  id: true,
});

export type InsertCampana = typeof campanaTable.$inferInsert;
export type CampanaRecord = typeof campanaTable.$inferSelect;

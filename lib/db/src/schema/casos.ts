import { createInsertSchema } from "drizzle-zod";
import { date, integer, pgTable, serial, text } from "drizzle-orm/pg-core";

export const casosTable = pgTable("casos", {
  numeroCaso: serial("numero_caso").primaryKey(),
  nombresParticipante: text("nombres_participante").notNull(),
  apellidosParticipante: text("apellidos_participante").notNull(),
  fechaNacimiento: date("fecha_nacimiento", { mode: "string" }).notNull(),
  edad: integer("edad").notNull(),
  dniParticipante: text("dni_participante").notNull(),
  nombresApoderado: text("nombres_apoderado"),
  apellidosApoderado: text("apellidos_apoderado"),
  dniApoderado: text("dni_apoderado"),
});

export const insertCasoSchema = createInsertSchema(casosTable).omit({
  numeroCaso: true,
});

export type InsertCaso = typeof casosTable.$inferInsert;
export type CasoRecord = typeof casosTable.$inferSelect;

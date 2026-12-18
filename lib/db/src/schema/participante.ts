import { createInsertSchema } from "drizzle-zod";
import { date, integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { apoderadoTable } from "./apoderado";

export const participanteTable = pgTable("Participante", {
  id: serial("id").primaryKey(),
  nDocumento: text("n_documento").notNull().unique(),
  fechaNacimiento: date("fecha_nacimiento", { mode: "string" }).notNull(),
  idApoderado: integer("id_apoderado").references(() => apoderadoTable.id, {
    onDelete: "set null",
  }),
  apellidos: text("apellidos").notNull(),
  nombres: text("nombres").notNull(),
  sexo: text("sexo").notNull(),
  gestante: text("gestante").notNull().default("No"),
  telefono: text("telefono"),
  correo: text("correo"),
});

export const insertParticipanteSchema = createInsertSchema(
  participanteTable,
).omit({
  id: true,
});

export type InsertParticipante = typeof participanteTable.$inferInsert;
export type ParticipanteRecordDb = typeof participanteTable.$inferSelect;

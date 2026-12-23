import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const apoderadoTable = pgTable("Apoderado", {
  id: serial("id").primaryKey(),
  tipoDocumento: text("tipo_documento").notNull().default("DNI"),
  nDocumento: text("n_documento").notNull().unique(),
  apellidos: text("apellidos").notNull(),
  nombres: text("nombres").notNull(),
  telefono: text("telefono"),
  correo: text("correo"),
});

export const insertApoderadoSchema = createInsertSchema(apoderadoTable).omit({
  id: true,
});

export type InsertApoderado = typeof apoderadoTable.$inferInsert;
export type ApoderadoRecordDb = typeof apoderadoTable.$inferSelect;

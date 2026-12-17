import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";

export const responsableTable = pgTable("Responsable", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  apellido: text("apellido").notNull(),
  cargo: text("cargo").notNull(),
  idCliente: integer("cliente_id").notNull().default(0),
  correo: text("correo"),
  contrasena: text("contrasena"),
});

export const insertResponsableSchema = createInsertSchema(
  responsableTable,
).omit({
  id: true,
});

export type InsertResponsable = typeof responsableTable.$inferInsert;
export type ResponsableRecord = typeof responsableTable.$inferSelect;

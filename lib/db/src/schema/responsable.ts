import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, serial, text } from "drizzle-orm/pg-core";
import { rolTable } from "./rol";

export const responsableTable = pgTable("Responsable", {
  id: serial("id").primaryKey(),
  nombre: text("nombre").notNull(),
  apellido: text("apellido").notNull(),
  cargo: text("cargo").notNull(),
  idCliente: integer("cliente_id").notNull().default(0),
  correo: text("correo"),
  contrasena: text("contrasena"),
  idRol: integer("id_rol")
    .notNull()
    .references(() => rolTable.id),
});

export const insertResponsableSchema = createInsertSchema(
  responsableTable,
).omit({
  id: true,
});

export type InsertResponsable = typeof responsableTable.$inferInsert;
export type ResponsableRecord = typeof responsableTable.$inferSelect;

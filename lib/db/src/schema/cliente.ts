import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text, varchar } from "drizzle-orm/pg-core";

export const clienteTable = pgTable("Cliente", {
  id: serial("id").primaryKey(),
  razonSocial: text("razon_social").notNull(),
  ruc: varchar("ruc", { length: 11 }).notNull().unique(),
});

export const insertClienteSchema = createInsertSchema(clienteTable).omit({
  id: true,
});

export type InsertCliente = typeof clienteTable.$inferInsert;
export type ClienteRecord = typeof clienteTable.$inferSelect;

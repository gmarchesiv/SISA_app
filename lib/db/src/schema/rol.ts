import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const rolTable = pgTable("Rol", {
  id: serial("id").primaryKey(),
  rol: text("rol").notNull().unique(),
});

export const insertRolSchema = createInsertSchema(rolTable).omit({
  id: true,
});

export type InsertRol = typeof rolTable.$inferInsert;
export type RolRecord = typeof rolTable.$inferSelect;

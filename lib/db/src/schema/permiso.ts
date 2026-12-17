import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const permisoTable = pgTable("Permiso", {
  id: serial("id").primaryKey(),
  permiso: text("permiso").notNull().unique(),
});

export const insertPermisoSchema = createInsertSchema(permisoTable).omit({
  id: true,
});

export type InsertPermiso = typeof permisoTable.$inferInsert;
export type PermisoRecord = typeof permisoTable.$inferSelect;

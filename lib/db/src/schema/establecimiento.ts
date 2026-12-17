import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const establecimientoTable = pgTable("Establecimiento", {
  id: serial("id").primaryKey(),
  establecimiento: text("establecimiento").notNull().unique(),
});

export const insertEstablecimientoSchema = createInsertSchema(
  establecimientoTable,
).omit({
  id: true,
});

export type InsertEstablecimiento = typeof establecimientoTable.$inferInsert;
export type EstablecimientoRecord = typeof establecimientoTable.$inferSelect;

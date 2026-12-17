import { createInsertSchema } from "drizzle-zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const programaTable = pgTable("Programa", {
  id: serial("id").primaryKey(),
  programa: text("programa").notNull().unique(),
});

export const insertProgramaSchema = createInsertSchema(programaTable).omit({
  id: true,
});

export type InsertPrograma = typeof programaTable.$inferInsert;
export type ProgramaRecord = typeof programaTable.$inferSelect;

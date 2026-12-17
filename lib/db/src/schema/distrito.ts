import { createInsertSchema } from "drizzle-zod";
import {
  integer,
  pgTable,
  serial,
  text,
  unique,
} from "drizzle-orm/pg-core";
import { provinciaTable } from "./provincia";

export const distritoTable = pgTable(
  "Distrito",
  {
    id: serial("id").primaryKey(),
    provinciaId: integer("provincia_id")
      .notNull()
      .references(() => provinciaTable.id),
    nombre: text("nombre").notNull(),
    altitudMsnm: integer("altitud_msnm").notNull(),
  },
  (table) => [
    unique("distrito_provincia_nombre_unique").on(
      table.provinciaId,
      table.nombre,
    ),
  ],
);

export const insertDistritoSchema = createInsertSchema(distritoTable).omit({
  id: true,
});

export type InsertDistrito = typeof distritoTable.$inferInsert;
export type DistritoRecord = typeof distritoTable.$inferSelect;

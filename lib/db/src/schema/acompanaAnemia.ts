import { createInsertSchema } from "drizzle-zod";
import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { casosTable } from "./casos";

export const acompanaAnemiaTable = pgTable(
  "acompana_anemia",
  {
    id: serial("id").primaryKey(),
    numeroCaso: integer("numero_caso")
      .notNull()
      .references(() => casosTable.numeroCaso, { onDelete: "cascade" }),
    visita: integer("visita").notNull(),
    recibeTratamiento: boolean("recibe_tratamiento").notNull(),
    medicamento: text("medicamento"),
    otroMedicamento: text("otro_medicamento"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("acompana_anemia_case_visit_unique").on(
      table.numeroCaso,
      table.visita,
    ),
  ],
);

export const insertAcompanaAnemiaSchema = createInsertSchema(
  acompanaAnemiaTable,
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAcompanaAnemia = typeof acompanaAnemiaTable.$inferInsert;
export type AcompanaAnemiaRecord = typeof acompanaAnemiaTable.$inferSelect;

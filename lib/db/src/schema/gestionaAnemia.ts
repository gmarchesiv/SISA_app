import { createInsertSchema } from "drizzle-zod";
import {
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { casosTable } from "./casos";

export interface GestionaAnemiaAnswers {
  responsableId: number | null;
  responsableNombre: string | null;
  contactoLlamada: string | null;
  segundoContacto: string | null;
  asistioEstablecimiento: string | null;
  establecimientoDestino: string | null;
  responsableReceptor: string | null;
  fechaAtencionDestino: string | null;
  recibioSuplementacion: string | null;
  tipoSuplementacion: string | null;
  otroTipoSuplementacion: string | null;
  quienEntrega: string | null;
  otroQuienEntrega: string | null;
  fechaInicioSuplementacion: string | null;
  motivoNoAcudio: string | null;
  motivoCierreGestiona: string | null;
  observacionesGestiona: string | null;
  faseGestionaCerrada: boolean;
  faseAcompanaCerrada: boolean;
}

export const gestionaAnemiaTable = pgTable(
  "gestiona_anemia",
  {
    id: serial("id").primaryKey(),
    numeroCaso: integer("numero_caso")
      .notNull()
      .references(() => casosTable.numeroCaso, { onDelete: "cascade" }),
    answers: jsonb("answers").$type<GestionaAnemiaAnswers>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("gestiona_anemia_case_unique").on(table.numeroCaso),
  ],
);

export const insertGestionaAnemiaSchema = createInsertSchema(
  gestionaAnemiaTable,
).omit({
  id: true,
  updatedAt: true,
});

export type InsertGestionaAnemia = typeof gestionaAnemiaTable.$inferInsert;
export type GestionaAnemiaRecord = typeof gestionaAnemiaTable.$inferSelect;

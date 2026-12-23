import { createInsertSchema } from "drizzle-zod";
import {
  boolean,
  date,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
import { campanaTable } from "./campana";

export const casosTable = pgTable("casos", {
  numeroCaso: serial("numero_caso").primaryKey(),
  idCampana: integer("id_campana").references(() => campanaTable.id),
  nombresParticipante: text("nombres_participante").notNull(),
  apellidosParticipante: text("apellidos_participante").notNull(),
  fechaNacimiento: date("fecha_nacimiento", { mode: "string" }).notNull(),
  edad: integer("edad").notNull(),
  dniParticipante: text("dni_participante").notNull(),
  nombresApoderado: text("nombres_apoderado"),
  apellidosApoderado: text("apellidos_apoderado"),
  dniApoderado: text("dni_apoderado"),
  telefonoApoderado: text("telefono_apoderado"),
  telefonoParticipante: text("telefono_participante"),
  altitudResidenciaMsnm: integer("altitud_residencia_msnm"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  semanasGestacionDetecta: integer("semanas_gestacion_detecta"),
  clasificacionAnemiaDetecta: text("clasificacion_anemia_detecta"),
  esGestante: boolean("es_gestante").notNull().default(false),
  esMenorUnAno: boolean("es_menor_un_ano").notNull().default(false),
  esNinosUnoDos: boolean("es_ninos_uno_dos").notNull().default(false),
  esNinosTresCuatro: boolean("es_ninos_tres_cuatro").notNull().default(false),
  esNinosCincoOnce: boolean("es_ninos_cinco_once").notNull().default(false),
});

export const insertCasoSchema = createInsertSchema(casosTable).omit({
  numeroCaso: true,
});

export type InsertCaso = typeof casosTable.$inferInsert;
export type CasoRecord = typeof casosTable.$inferSelect;

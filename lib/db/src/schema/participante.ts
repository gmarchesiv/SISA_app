import { createInsertSchema } from "drizzle-zod";
import { sql } from "drizzle-orm";
import {
  date,
  integer,
  pgTable,
  serial,
  text,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { apoderadoTable } from "./apoderado";
import { departamentoTable } from "./departamento";
import { distritoTable } from "./distrito";
import { provinciaTable } from "./provincia";
import { unidadTable } from "./unidad";

export const participanteTable = pgTable("Participante", {
  id: serial("id").primaryKey(),
  nDocumento: text("n_documento").notNull(),
  tipoDocumento: text("tipo_documento").notNull().default("DNI"),
  fechaNacimiento: date("fecha_nacimiento", { mode: "string" }).notNull(),
  idApoderado: integer("id_apoderado").references(() => apoderadoTable.id, {
    onDelete: "set null",
  }),
  apellidos: text("apellidos").notNull(),
  nombres: text("nombres").notNull(),
  sexo: text("sexo").notNull(),
  gestante: text("gestante").notNull().default("No"),
  telefono: text("telefono"),
  correo: text("correo"),
  direccion: text("direccion"),
  idDepartamento: integer("id_departamento").references(
    () => departamentoTable.id,
  ),
  idProvincia: integer("id_provincia").references(() => provinciaTable.id),
  idDistrito: integer("id_distrito").references(() => distritoTable.id),
  idDepartamento4m: integer("id_departamento_4m").references(
    () => departamentoTable.id,
  ),
  idProvincia4m: integer("id_provincia_4m").references(
    () => provinciaTable.id,
  ),
  idDistrito4m: integer("id_distrito_4m").references(() => distritoTable.id),
  idUnidad: integer("id_unidad").references(() => unidadTable.id),
  consentimiento: text("consentimiento").notNull().default("No"),
}, (table) => [
  uniqueIndex("participante_documento_real_unique")
    .on(table.nDocumento)
    .where(sql`${table.tipoDocumento} <> 'Sin documento'`),
]);

export const insertParticipanteSchema = createInsertSchema(
  participanteTable,
).omit({
  id: true,
});

export type InsertParticipante = typeof participanteTable.$inferInsert;
export type ParticipanteRecordDb = typeof participanteTable.$inferSelect;

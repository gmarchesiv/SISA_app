import { createInsertSchema } from "drizzle-zod";
import { integer, pgTable, primaryKey } from "drizzle-orm/pg-core";
import { permisoTable } from "./permiso";
import { rolTable } from "./rol";

export const rolPermisoTable = pgTable(
  "Rol_Permiso",
  {
    idRol: integer("id_rol")
      .notNull()
      .references(() => rolTable.id),
    idPermiso: integer("id_permiso")
      .notNull()
      .references(() => permisoTable.id),
  },
  (table) => [primaryKey({ columns: [table.idRol, table.idPermiso] })],
);

export const insertRolPermisoSchema = createInsertSchema(rolPermisoTable);

export type InsertRolPermiso = typeof rolPermisoTable.$inferInsert;
export type RolPermisoRecord = typeof rolPermisoTable.$inferSelect;

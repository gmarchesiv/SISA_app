// Export your models here. Add one export per file
// export * from "./posts";
//
// Each model/table should ideally be split into different files.
// Each model/table should define a Drizzle table, insert schema, and types:
//
//   import { pgTable, text, serial } from "drizzle-orm/pg-core";
//   import { createInsertSchema } from "drizzle-zod";
//   import { z } from "zod/v4";
//
//   export const postsTable = pgTable("posts", {
//     id: serial("id").primaryKey(),
//     title: text("title").notNull(),
//   });
//
//   export const insertPostSchema = createInsertSchema(postsTable).omit({ id: true });
//   export type InsertPost = z.infer<typeof insertPostSchema>;
//   export type Post = typeof postsTable.$inferSelect;

export * from "./casos";
export * from "./acompanaAnemia";
export * from "./gestionaAnemia";
export * from "./cliente";
export * from "./departamento";
export * from "./provincia";
export * from "./distrito";
export * from "./unidad";
export * from "./programa";
export * from "./campana";
export * from "./establecimiento";
export * from "./rol";
export * from "./permiso";
export * from "./rolPermiso";
export * from "./responsable";
export * from "./apoderado";
export * from "./participante";
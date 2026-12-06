import { pgTable, bigint, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { citext } from "./types";

/**
 * The ONLY authenticated principal on the platform (v2 model):
 * the Super Admin. There are no reader/author accounts.
 */
export const admins = pgTable("admins", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  publicId: uuid("public_id").notNull().defaultRandom().unique(),
  email: citext("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

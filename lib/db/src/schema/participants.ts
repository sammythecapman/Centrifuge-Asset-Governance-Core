import { pgTable, text, serial, timestamp, real, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const participantsTable = pgTable("participants", {
  id: serial("id").primaryKey(),
  address: text("address").notNull().unique(),
  alias: text("alias").notNull(),
  totalReputation: real("total_reputation").notNull().default(0),
  reputationByCategory: jsonb("reputation_by_category").notNull().default({}),
  votingPower: real("voting_power").notNull().default(0),
  decayRate: real("decay_rate").notNull().default(0.02),
  contributions: integer("contributions").notNull().default(0),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertParticipantSchema = createInsertSchema(participantsTable).omit({
  id: true,
  joinedAt: true,
  lastActiveAt: true,
});
export type InsertParticipant = z.infer<typeof insertParticipantSchema>;
export type Participant = typeof participantsTable.$inferSelect;

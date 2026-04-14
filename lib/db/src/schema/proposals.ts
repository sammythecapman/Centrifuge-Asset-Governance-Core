import { pgTable, text, serial, timestamp, real, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const proposalsTable = pgTable("proposals", {
  id: serial("id").primaryKey(),
  cpNumber: text("cp_number").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  author: text("author").notNull(),
  authorAlias: text("author_alias").notNull(),
  status: text("status").notNull().default("draft"),
  branch: text("branch").notNull().default("legislative"),
  votesFor: real("votes_for").notNull().default(0),
  votesAgainst: real("votes_against").notNull().default(0),
  votesAbstain: real("votes_abstain").notNull().default(0),
  quorumRequired: real("quorum_required").notNull().default(4000000),
  quorumReached: boolean("quorum_reached").notNull().default(false),
  valuesAlignmentScore: real("values_alignment_score").notNull().default(0),
  descriptionMission: text("description_mission"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  votingEndsAt: timestamp("voting_ends_at", { withTimezone: true }),
  timelockEndsAt: timestamp("timelock_ends_at", { withTimezone: true }),
});

export const insertProposalSchema = createInsertSchema(proposalsTable).omit({
  id: true,
  createdAt: true,
});
export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposalsTable.$inferSelect;

import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, participantsTable } from "@workspace/db";
import {
  CreateParticipantBody,
  GetParticipantParams,
} from "@workspace/api-zod";

const router = Router();

const REPUTATION_CATEGORIES = [
  "protocol_dev",
  "governance",
  "security_audit",
  "rwa_curation",
  "defi_integration",
  "community_education",
];

function calcVotingPower(rep: number): number {
  return Math.min(Math.sqrt(rep) / 10, 100);
}

router.get("/reputation/participants", async (req, res): Promise<void> => {
  const rows = await db.select().from(participantsTable).orderBy(participantsTable.totalReputation);
  const result = rows.map((p) => ({
    address: p.address,
    alias: p.alias,
    totalReputation: p.totalReputation,
    reputationByCategory: p.reputationByCategory as Record<string, number>,
    votingPower: p.votingPower,
    joinedAt: p.joinedAt.toISOString(),
    lastActiveAt: p.lastActiveAt.toISOString(),
    decayRate: p.decayRate,
    contributions: p.contributions,
  }));
  res.json(result);
});

router.post("/reputation/participants", async (req, res): Promise<void> => {
  const parsed = CreateParticipantBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db.select().from(participantsTable).where(eq(participantsTable.address, parsed.data.address));
  if (existing.length > 0) {
    res.status(409).json({ error: "Participant already registered" });
    return;
  }

  const initRep: Record<string, number> = {};
  REPUTATION_CATEGORIES.forEach((c) => (initRep[c] = 0));

  const [row] = await db.insert(participantsTable).values({
    address: parsed.data.address,
    alias: parsed.data.alias,
    totalReputation: 0,
    reputationByCategory: initRep,
    votingPower: 0,
    decayRate: 0.02,
    contributions: 0,
  }).returning();

  res.status(201).json({
    address: row.address,
    alias: row.alias,
    totalReputation: row.totalReputation,
    reputationByCategory: row.reputationByCategory as Record<string, number>,
    votingPower: row.votingPower,
    joinedAt: row.joinedAt.toISOString(),
    lastActiveAt: row.lastActiveAt.toISOString(),
    decayRate: row.decayRate,
    contributions: row.contributions,
  });
});

router.get("/reputation/participants/:address", async (req, res): Promise<void> => {
  const params = GetParticipantParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const rows = await db.select().from(participantsTable).where(eq(participantsTable.address, params.data.address));
  if (rows.length === 0) {
    res.status(404).json({ error: "Participant not found" });
    return;
  }

  const p = rows[0];
  res.json({
    address: p.address,
    alias: p.alias,
    totalReputation: p.totalReputation,
    reputationByCategory: p.reputationByCategory as Record<string, number>,
    votingPower: p.votingPower,
    joinedAt: p.joinedAt.toISOString(),
    lastActiveAt: p.lastActiveAt.toISOString(),
    decayRate: p.decayRate,
    contributions: p.contributions,
  });
});

router.get("/reputation/leaderboard", async (req, res): Promise<void> => {
  const rows = await db.select().from(participantsTable).orderBy(participantsTable.totalReputation);
  const sorted = [...rows].sort((a, b) => b.totalReputation - a.totalReputation).slice(0, 20);

  const result = sorted.map((p, idx) => {
    const cats = p.reputationByCategory as Record<string, number>;
    const topCategory = Object.entries(cats).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "governance";
    return {
      rank: idx + 1,
      address: p.address,
      alias: p.alias,
      totalReputation: p.totalReputation,
      votingPower: p.votingPower,
      topCategory,
    };
  });

  res.json(result);
});

export default router;

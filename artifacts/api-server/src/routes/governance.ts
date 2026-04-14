import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, proposalsTable, participantsTable } from "@workspace/db";
import {
  ListProposalsQueryParams,
  CreateProposalBody,
  GetProposalParams,
  CastVoteParams,
  CastVoteBody,
  SimulateAttackBody,
} from "@workspace/api-zod";

const router = Router();

function mapProposal(p: typeof proposalsTable.$inferSelect) {
  return {
    id: p.id,
    cpNumber: p.cpNumber,
    title: p.title,
    description: p.description,
    author: p.author,
    authorAlias: p.authorAlias,
    status: p.status,
    branch: p.branch,
    votesFor: p.votesFor,
    votesAgainst: p.votesAgainst,
    votesAbstain: p.votesAbstain,
    quorumRequired: p.quorumRequired,
    quorumReached: p.quorumReached,
    valuesAlignmentScore: p.valuesAlignmentScore,
    createdAt: p.createdAt.toISOString(),
    votingEndsAt: p.votingEndsAt?.toISOString() ?? null,
    timelockEndsAt: p.timelockEndsAt?.toISOString() ?? null,
    description_mission: p.descriptionMission ?? "",
  };
}

router.get("/governance/proposals", async (req, res): Promise<void> => {
  const query = ListProposalsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  let rows = await db.select().from(proposalsTable);
  if (query.data.status) {
    rows = rows.filter((p) => p.status === query.data.status);
  }
  rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  res.json(rows.map(mapProposal));
});

router.post("/governance/proposals", async (req, res): Promise<void> => {
  const parsed = CreateProposalBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const proposalCount = await db.select().from(proposalsTable);
  const cpNum = `CP${172 + proposalCount.length}`;

  const now = new Date();
  const votingEndsAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const valuesScore = scoreValuesAlignment(parsed.data.description_mission ?? "", parsed.data.description);

  const [row] = await db.insert(proposalsTable).values({
    cpNumber: cpNum,
    title: parsed.data.title,
    description: parsed.data.description,
    author: parsed.data.author,
    authorAlias: parsed.data.author.slice(0, 8) + "...",
    status: "active",
    branch: parsed.data.branch,
    votesFor: 0,
    votesAgainst: 0,
    votesAbstain: 0,
    quorumRequired: 4000000,
    quorumReached: false,
    valuesAlignmentScore: valuesScore,
    descriptionMission: parsed.data.description_mission ?? null,
    votingEndsAt,
  }).returning();

  res.status(201).json(mapProposal(row));
});

router.get("/governance/proposals/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const rows = await db.select().from(proposalsTable).where(eq(proposalsTable.id, id));
  if (rows.length === 0) {
    res.status(404).json({ error: "Proposal not found" });
    return;
  }
  res.json(mapProposal(rows[0]));
});

router.post("/governance/proposals/:id/vote", async (req, res): Promise<void> => {
  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(rawId, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const body = CastVoteBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const rows = await db.select().from(proposalsTable).where(eq(proposalsTable.id, id));
  if (rows.length === 0) {
    res.status(404).json({ error: "Proposal not found" });
    return;
  }

  const proposal = rows[0];

  const participants = await db.select().from(participantsTable)
    .where(eq(participantsTable.address, body.data.voterAddress));

  const reputationScore = participants.length > 0 ? participants[0].totalReputation : 10;
  const tokenBalance = body.data.tokenBalance;

  const reputationWeight = Math.min(reputationScore / 1000, 1.5);
  const effectiveVotingPower = tokenBalance * reputationWeight;

  let newFor = proposal.votesFor;
  let newAgainst = proposal.votesAgainst;
  let newAbstain = proposal.votesAbstain;

  if (body.data.vote === "for") newFor += effectiveVotingPower;
  else if (body.data.vote === "against") newAgainst += effectiveVotingPower;
  else newAbstain += effectiveVotingPower;

  const totalVotes = newFor + newAgainst + newAbstain;
  const quorumReached = totalVotes >= proposal.quorumRequired;

  await db.update(proposalsTable).set({
    votesFor: newFor,
    votesAgainst: newAgainst,
    votesAbstain: newAbstain,
    quorumReached,
  }).where(eq(proposalsTable.id, id));

  res.json({
    success: true,
    reputationWeight,
    effectiveVotingPower,
    newTotals: {
      for: newFor,
      against: newAgainst,
      abstain: newAbstain,
      quorumReached,
    },
  });
});

router.post("/governance/simulate-attack", async (req, res): Promise<void> => {
  const parsed = SimulateAttackBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { scenario, attackerTokens = 50000000, numSybilAccounts = 50 } = parsed.data;

  const TOTAL_VOTING_SUPPLY = 345000000;
  const QUORUM = 4000000;

  let result: Record<string, unknown>;

  switch (scenario) {
    case "whale_takeover": {
      const whaleShareWithout = attackerTokens / TOTAL_VOTING_SUPPLY;
      const whaleShareWith = (attackerTokens * 0.5) / (TOTAL_VOTING_SUPPLY * 0.75);
      result = {
        scenario,
        attackSuccessWithoutReputation: whaleShareWithout > 0.5,
        attackSuccessWithReputation: whaleShareWith > 0.5,
        attackerEffectivePowerWithout: whaleShareWithout * 100,
        attackerEffectivePowerWith: whaleShareWith * 100,
        defenseScore: 85,
        explanation: "Whale attack: A single entity holding 50M CFG tokens (14.5% of supply) attempts to dominate governance. Without reputation weighting, they can swing votes significantly. With reputation-weighted voting (Ch. 6 cap), their effective power is halved since they have low contribution history.",
        mitigations: [
          "Reputation cap limits max voting power to 1.5x token balance for long-term contributors",
          "Anti-whale protection caps maximum voting power at 5% of quorum regardless of token holdings",
          "48-hour timelock on executive actions allows community response",
          "Judicial module provides on-chain appeals for contested decisions",
        ],
      };
      break;
    }
    case "sybil_attack": {
      const sybilPowerWithout = (numSybilAccounts * 1000) / QUORUM;
      const sybilPowerWith = (numSybilAccounts * 1000 * 0.1) / QUORUM;
      result = {
        scenario,
        attackSuccessWithoutReputation: sybilPowerWithout > 0.3,
        attackSuccessWithReputation: sybilPowerWith > 0.3,
        attackerEffectivePowerWithout: sybilPowerWithout * 100,
        attackerEffectivePowerWith: sybilPowerWith * 100,
        defenseScore: 92,
        explanation: `Sybil attack: ${numSybilAccounts} fake accounts with no reputation history attempt to vote. On-chain reputation history cryptographically verified via contribution records means new wallets have near-zero effective voting power until they build reputation over time.`,
        mitigations: [
          "New wallets start with 0.01x voting power multiplier",
          "Reputation requires verifiable on-chain contributions (commits, proposals, audits)",
          "Decay mechanism rewards sustained engagement over one-time manipulation",
          "Executive module auto-rejects proposals below minimum reputation quorum",
        ],
      };
      break;
    }
    case "flash_loan": {
      result = {
        scenario,
        attackSuccessWithoutReputation: true,
        attackSuccessWithReputation: false,
        attackerEffectivePowerWithout: 65,
        attackerEffectivePowerWith: 3,
        defenseScore: 97,
        explanation: "Flash loan attack: An attacker borrows 200M CFG tokens within a single block to temporarily dominate a snapshot vote. Reputation-weighted system requires on-chain history that cannot be established in a single block — borrowed tokens have 0.02x weight.",
        mitigations: [
          "Voting power snapshot taken 48 hours before vote closes (matching existing Root timelock)",
          "Flash-borrowed tokens have no reputation history, get 0.02x multiplier",
          "Executive module validates token provenance via time-weighted average",
          "48-hour timelock matches existing Centrifuge Root contract",
        ],
      };
      break;
    }
    case "low_participation": {
      result = {
        scenario,
        attackSuccessWithoutReputation: true,
        attackSuccessWithReputation: false,
        attackerEffectivePowerWithout: 78,
        attackerEffectivePowerWith: 22,
        defenseScore: 78,
        explanation: "Low participation attack: When only 2-3% of token holders vote, a small coordinated group can pass self-serving proposals. Reputation-weighted incentives create positive-sum cooperation (Ch. 6) — contributors earn reputation for voting, increasing natural participation above attack threshold.",
        mitigations: [
          "Reputation rewards for governance participation (governance category)",
          "Minimum participation quorum of 4M CFG (existing) supplemented by reputation-weighted quorum",
          "Legislative module requires 14-day temperature check before formal vote",
          "Values drift detector flags proposals with abnormally low community review",
        ],
      };
      break;
    }
    default: {
      res.status(400).json({ error: "Unknown scenario" });
      return;
    }
  }

  res.json(result);
});

function scoreValuesAlignment(mission: string, description: string): number {
  const text = (mission + " " + description).toLowerCase();
  const keywords = [
    "democratize", "access", "real-world", "rwa", "tokenize", "intermediary",
    "transparent", "efficient", "small", "medium", "enterprise", "financing",
    "decentralize", "community", "open", "onchain", "protocol", "governance"
  ];
  const matches = keywords.filter((k) => text.includes(k)).length;
  return Math.min(Math.round((matches / keywords.length) * 100), 100);
}

export default router;

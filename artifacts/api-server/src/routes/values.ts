import { Router } from "express";
import { ScoreValuesAlignmentBody } from "@workspace/api-zod";

const router = Router();

const VALUES_DIMENSIONS = [
  { name: "Financial Inclusion", weight: 0.25, keywords: ["small", "medium", "enterprise", "sme", "access", "democratize", "barrier", "cost"] },
  { name: "Decentralization", weight: 0.25, keywords: ["decentralize", "community", "governance", "distributed", "onchain", "protocol", "dao", "trustless"] },
  { name: "Transparency", weight: 0.20, keywords: ["transparent", "open", "verifiable", "audit", "public", "history", "record", "cryptographic"] },
  { name: "Real-World Impact", weight: 0.15, keywords: ["real-world", "rwa", "asset", "tokenize", "financing", "fund", "pool", "institution"] },
  { name: "Protocol Sustainability", weight: 0.15, keywords: ["long-term", "sustainable", "incentive", "treasury", "revenue", "growth", "ecosystem", "fee"] },
];

const DRIFT_DATA = [
  { period: "2021 Q2-Q4", driftScore: 5, dominantTrend: "Mission-aligned" },
  { period: "2022 Q1-Q2", driftScore: 8, dominantTrend: "Mission-aligned" },
  { period: "2022 Q3-Q4", driftScore: 12, dominantTrend: "Slight centralization" },
  { period: "2023 Q1-Q2", driftScore: 10, dominantTrend: "Mission-aligned" },
  { period: "2023 Q3-Q4", driftScore: 15, dominantTrend: "Efficiency focus" },
  { period: "2024 Q1-Q2", driftScore: 18, dominantTrend: "Foundation influence" },
  { period: "2024 Q3-Q4", driftScore: 22, dominantTrend: "Centralization drift" },
  { period: "2025 Q3-Q4", driftScore: 68, dominantTrend: "CRITICAL: Governance pause" },
];

const FLAGGED_DECISIONS = [
  {
    cpNumber: "CP171",
    title: "DAO Governance Pause — CNF Board Execution",
    driftType: "Centralization",
    severity: "high",
    explanation: "CP171 explicitly paused DAO governance and transferred executive power to a 6-person CNF board including multiple Centrifuge Labs co-founders. This represents a significant deviation from the founding principle of distributed decision-making (Ch. 2-3), even though the intent was operational efficiency.",
  },
  {
    cpNumber: "CP149",
    title: "115M CFG Token Mint",
    driftType: "Treasury Concentration",
    severity: "medium",
    explanation: "Foundation-managed allocation of 115M new tokens without a clear community-controlled distribution mechanism creates implicit centralization of incentive power, conflicting with the merit-based work-to-earn model (Ch. 9).",
  },
];

router.post("/values/alignment", async (req, res): Promise<void> => {
  const parsed = ScoreValuesAlignmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const text = (parsed.data.proposalTitle + " " + parsed.data.proposalDescription + " " + parsed.data.missionStatement).toLowerCase();

  const dimensions = VALUES_DIMENSIONS.map((dim) => {
    const matches = dim.keywords.filter((k) => text.includes(k)).length;
    const score = Math.min(Math.round((matches / dim.keywords.length) * 100), 100);
    const weighted = score * dim.weight;
    let rationale = "";
    if (score >= 70) rationale = `Strong alignment — ${matches} of ${dim.keywords.length} key terms present.`;
    else if (score >= 40) rationale = `Partial alignment — ${matches} of ${dim.keywords.length} key terms found. Consider elaborating on this dimension.`;
    else rationale = `Weak alignment — only ${matches} of ${dim.keywords.length} relevant terms found. Proposal should more explicitly address this value.`;
    return { name: dim.name, score: Math.round(weighted * 10) / 10, rationale };
  });

  const overallScore = Math.round(dimensions.reduce((s, d) => s + d.score, 0));
  const flags: string[] = [];
  if (overallScore < 40) flags.push("LOW_ALIGNMENT: Proposal may conflict with Centrifuge's founding mission");
  if (!text.includes("governance") && !text.includes("community")) flags.push("GOVERNANCE_GAP: Proposal lacks community governance considerations");
  if (!text.includes("rwa") && !text.includes("real-world") && !text.includes("tokenize")) flags.push("RWA_DISCONNECT: Proposal does not reference core RWA use case");

  let recommendation = "";
  if (overallScore >= 75) recommendation = "Strong values alignment. Proposal is well-positioned for community support.";
  else if (overallScore >= 50) recommendation = "Moderate alignment. Strengthen connection to financial inclusion and decentralization goals.";
  else recommendation = "Weak alignment. Significant revision recommended to align with Centrifuge's founding mission.";

  res.json({ overallScore, dimensions, flags, recommendation });
});

router.get("/values/drift", async (_req, res): Promise<void> => {
  res.json({
    currentDriftScore: 68,
    driftByPeriod: DRIFT_DATA,
    flaggedDecisions: FLAGGED_DECISIONS,
    overallAssessment: "CRITICAL: The CP171 governance pause represents the most significant values drift event in Centrifuge's history. While justified by operational necessity, the concentration of executive power in the CNF board (including multiple Centrifuge Labs co-founders) directly conflicts with the founding principle of distributed governance. Immediate action recommended: implement tripartite governance reinstatement per Ch. 7 framework.",
  });
});

export default router;

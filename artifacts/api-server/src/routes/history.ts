import { Router } from "express";

const router = Router();

const TIMELINE_EVENTS = [
  { id: 1, cpNumber: "CP1", title: "Centrifuge Chain Genesis", type: "milestone", date: "2021-05-15", description: "Launch of the Centrifuge Chain with CFG token governance enabled. Initial governance parameters established.", outcome: "executed", participation: 0, significance: "critical" },
  { id: 2, cpNumber: "CP15", title: "POP (Pool Onboarding Proposal) Framework", type: "proposal", date: "2021-09-12", description: "Established the standardized process for onboarding real-world asset pools to the Centrifuge protocol.", outcome: "passed", participation: 12.4, significance: "high" },
  { id: 3, cpNumber: "CP29", title: "Treasury Diversification into Stables", type: "treasury", date: "2022-02-18", description: "Approved conversion of 15% of treasury CFG holdings into USDC for operational stability.", outcome: "passed", participation: 8.7, significance: "medium" },
  { id: 4, cpNumber: "CP47", title: "MakerDAO RWA Integration", type: "milestone", date: "2022-06-03", description: "Centrifuge pools approved as RWA collateral for MakerDAO DAI minting — first major DeFi integration.", outcome: "executed", participation: 15.2, significance: "critical" },
  { id: 5, cpNumber: "CP78", title: "Ambassador Program Launch", type: "contributor", date: "2022-11-20", description: "Established community ambassador program to expand governance participation globally.", outcome: "passed", participation: 6.3, significance: "medium" },
  { id: 6, cpNumber: "CP99", title: "CFG Staking Rewards Adjustment", type: "proposal", date: "2023-03-14", description: "Modified CFG staking reward parameters to reduce sell pressure and improve long-term holder alignment.", outcome: "passed", participation: 9.1, significance: "medium" },
  { id: 7, cpNumber: "CP118", title: "Centrifuge Prime Launch", type: "milestone", date: "2023-08-22", description: "Launch of Centrifuge Prime enabling DeFi-native organizations (Frax, Gnosis Safe) to access RWA portfolios.", outcome: "executed", participation: 18.5, significance: "critical" },
  { id: 8, cpNumber: "CP131", title: "Cross-Chain Protocol Expansion", type: "proposal", date: "2023-12-07", description: "Approved multi-chain deployment across Base, Arbitrum, and Avalanche to expand protocol reach.", outcome: "passed", participation: 11.3, significance: "high" },
  { id: 9, cpNumber: "CP149", title: "115M CFG Token Mint for Ecosystem", type: "treasury", date: "2024-04-29", description: "Minted 115M new CFG tokens: 100M vesting linearly through April 2029 for ecosystem incentives, 15M for immediate use.", outcome: "passed", participation: 14.8, significance: "high" },
  { id: 10, cpNumber: "CP155", title: "Security Audit Partnership (Cantina)", type: "proposal", date: "2024-07-16", description: "Approved $250K ongoing bug bounty program with Cantina and added Cantina signers to Protocol Guardian multisig.", outcome: "passed", participation: 7.2, significance: "medium" },
  { id: 11, cpNumber: "CP163", title: "ERC-7540 Async Vault Standard Adoption", type: "milestone", date: "2024-10-03", description: "Protocol upgraded to support asynchronous ERC-7540 vaults, enabling larger institutional asset flows.", outcome: "executed", participation: 5.8, significance: "high" },
  { id: 12, cpNumber: "CP171", title: "DAO Governance Pause — CNF Board Execution", type: "pause", date: "2025-11-08", description: "Governance formally paused per CP171. Day-to-day execution transferred to Centrifuge Network Foundation (CNF) board. Active DAO voting suspended to eliminate execution bottlenecks. Reinstatement pathway defined.", outcome: "executed", participation: 22.1, significance: "critical" },
  { id: 13, cpNumber: "CP172", title: "Reputation-Weighted Governance Reinstatement", type: "proposal", date: "2026-04-14", description: "Proposed reinstatement of DAO governance with tripartite model: reputation-weighted voting (Ch. 6), executive/legislative/judicial branches (Ch. 7), and enhanced financial coherence (Ch. 8).", outcome: "pending", participation: 0, significance: "critical" },
];

router.get("/history/timeline", async (req, res): Promise<void> => {
  let events = [...TIMELINE_EVENTS];

  if (req.query.from) {
    events = events.filter((e) => e.date >= (req.query.from as string));
  }
  if (req.query.to) {
    events = events.filter((e) => e.date <= (req.query.to as string));
  }
  if (req.query.type) {
    events = events.filter((e) => e.type === req.query.type);
  }

  res.json(events);
});

router.get("/history/analytics", async (_req, res): Promise<void> => {
  const proposalsByMonth = [
    { month: "2021-05", count: 3, participation: 14.2 },
    { month: "2021-09", count: 4, participation: 12.4 },
    { month: "2022-02", count: 5, participation: 8.7 },
    { month: "2022-06", count: 6, participation: 15.2 },
    { month: "2022-11", count: 4, participation: 6.3 },
    { month: "2023-03", count: 7, participation: 9.1 },
    { month: "2023-08", count: 8, participation: 18.5 },
    { month: "2023-12", count: 6, participation: 11.3 },
    { month: "2024-04", count: 9, participation: 14.8 },
    { month: "2024-07", count: 5, participation: 7.2 },
    { month: "2024-10", count: 4, participation: 5.8 },
    { month: "2025-11", count: 1, participation: 22.1 },
  ];

  res.json({
    totalProposals: 171,
    passRate: 78.4,
    avgParticipation: 10.3,
    activeContributors: 847,
    proposalsByMonth,
    prePauseAvgParticipation: 10.8,
    postPauseAvgParticipation: 0,
    institutionalHealthScore: 62,
  });
});

export default router;

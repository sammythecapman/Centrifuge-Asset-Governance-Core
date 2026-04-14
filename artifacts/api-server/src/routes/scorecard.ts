import { Router } from "express";

const router = Router();

const SCORECARD_BEFORE = [
  { category: "1. Decentralization", institution: "Governance", score: 3, maxScore: 10, justification: "DAO governance paused per CP171. Power concentrated in 6-person CNF board including Centrifuge Labs co-founders. Protocol admin via multisig Safe wallets, not token-holder voting.", textbookRef: "Ch. 2-3: Diffusion of decision-making to reduce single points of control", improvement: "Reactivate tripartite governance with reputation-weighted voting" },
  { category: "2. Attack Resistance", institution: "Governance", score: 7, maxScore: 10, justification: "24 security reviews (Spearbit, Blackthorn, Sherlock), $250K bug bounty, 48-hour timelock, zero exploits since 2019. Residual risk from small multisig.", textbookRef: "Ch. 5: Economic cost-of-attack and layered security vectors", improvement: "Reputation system adds sybil resistance and anti-whale protections" },
  { category: "3. Governance", institution: "Governance", score: 3, maxScore: 10, justification: "Governance formally paused. No active proposal, quorum, or voting mechanism operational. Reinstatement pathway exists but unactivated.", textbookRef: "Ch. 4: Sustainable participatory mechanisms preventing tyranny of the majority", improvement: "Tripartite model: Executive + Legislative + Judicial branches" },
  { category: "4. Fundraising", institution: "Finance", score: 6, maxScore: 10, justification: "3% annual inflation, 115M new tokens (CP149), diversified allocations. Token-based model with limited revenue diversification.", textbookRef: "Ch. 6: Mechanism diversity, treasury sustainability, transparent management", improvement: "Protocol fee revenue streams from $2B+ TVL base" },
  { category: "5. Payment System", institution: "Processing/Smart Contracts", score: 8, maxScore: 10, justification: "ERC-4626/7540/7575 vaults, 9 chains, USDC/USDT, automated NAV, on-chain double-entry bookkeeping.", textbookRef: "Ch. 7: Automated trustless value transfer with minimal friction", improvement: "Minor: add contributor compensation via stablecoin streaming" },
  { category: "6. Regulatory Compliance", institution: "Services", score: 8, maxScore: 10, justification: "CNF registered non-profit, CLO with 25+ years financial law, KYC/AML transfer hooks, permissioned investment fund support.", textbookRef: "Ch. 8: Legal entity wrappers, jurisdictional recognition, off-chain legal interaction", improvement: "Automate compliance reporting via governance history module" },
  { category: "7. Work to Earn", institution: "Reputation", score: 4, maxScore: 10, justification: "No documented bounty/grants/merit-based contributor pathway. Centrifuge Labs is effectively a traditional company with open-source code.", textbookRef: "Ch. 9: Merit-based pathways with reputation accrual and upward mobility", improvement: "Multi-category reputation tokens with decay and contribution tracking" },
  { category: "8. Impact Creation", institution: "Transcendental Unifying Values", score: 6, maxScore: 10, justification: "$2B+ TVL tokenized, co-founded Tokenized Asset Coalition, RWA Summit organizer. Missing specific social/environmental metrics.", textbookRef: "Ch. 10: Measurable social/economic outcomes and public-goods contributions", improvement: "Values alignment scoring and drift detection for all proposals" },
  { category: "9. Chain Agnosticism", institution: "Processing/Smart Contracts", score: 9, maxScore: 10, justification: "9 blockchains, 4 independent bridge adapters (LayerZero, Chainlink CCIP, Axelar, Wormhole), non-EVM support (Solana, Stellar).", textbookRef: "Ch. 11: Cross-chain deployment capability and bridge diversity", improvement: "Already near best-in-class — maintain as multi-chain expands" },
  { category: "10. Consulting", institution: "Services", score: 5, maxScore: 10, justification: "Protocol guidance available but no formal structured consulting or advisory service layer for pool issuers.", textbookRef: "Ch. 5: Institutional maturity in service provision", improvement: "Add structured onboarding and advisory pathway for RWA pool issuers" },
  { category: "11. Reputation System", institution: "Reputation", score: 2, maxScore: 10, justification: "No on-chain reputation system. CFG token balance equals voting power — recent purchasers have same weight as long-term contributors.", textbookRef: "Ch. 6: Reputation as proper incentive for decentralized cooperation", improvement: "Multi-type reputation tokens with on-chain history and decay" },
  { category: "12. Stablecoin Integration", institution: "Stablecoin", score: 6, maxScore: 10, justification: "USDC/USDT supported in vaults but no native stablecoin or stable contributor compensation mechanism.", textbookRef: "Ch. 8: Stablecoin integration for operational stability", improvement: "Stablecoin streaming for contributor compensation" },
  { category: "13. History & Transparency", institution: "History", score: 5, maxScore: 10, justification: "CP proposals on GitHub but no unified searchable governance history. No pre/post-pause analytics. Fragmented transparency.", textbookRef: "Ch. 9: Verifiable information repositories for trustworthy marketplaces", improvement: "Unified governance timeline with cryptographic anchoring" },
];

const SCORECARD_AFTER = SCORECARD_BEFORE.map((item) => {
  const improvements: Record<string, number> = {
    "1. Decentralization": 8,
    "2. Attack Resistance": 9,
    "3. Governance": 8,
    "4. Fundraising": 8,
    "5. Payment System": 9,
    "6. Regulatory Compliance": 9,
    "7. Work to Earn": 7,
    "8. Impact Creation": 8,
    "9. Chain Agnosticism": 9,
    "10. Consulting": 7,
    "11. Reputation System": 8,
    "12. Stablecoin Integration": 8,
    "13. History & Transparency": 8,
  };
  return { ...item, score: improvements[item.category] ?? item.score };
});

const totalBefore = SCORECARD_BEFORE.reduce((s, i) => s + i.score, 0);
const totalAfter = SCORECARD_AFTER.reduce((s, i) => s + i.score, 0);

router.get("/scorecard", async (_req, res): Promise<void> => {
  res.json({
    before: SCORECARD_BEFORE,
    after: SCORECARD_AFTER,
    overallBefore: totalBefore,
    overallAfter: totalAfter,
  });
});

export default router;

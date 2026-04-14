import { Router } from "express";
import { SimulateTokenomicsBody } from "@workspace/api-zod";

const router = Router();

const BASE_TOKENOMICS = {
  totalSupply: 691800000,
  circulatingSupply: 345900000,
  inflationRate: 0.03,
  treasuryBalance: 28500000,
  teamVestingRemaining: 58000000,
  ecosystemAllocation: 166032000,
  incentiveTokensVesting: 100000000,
  cfgPrice: 0.48,
};

router.get("/finance/tokenomics", async (_req, res): Promise<void> => {
  res.json(BASE_TOKENOMICS);
});

router.post("/finance/simulate", async (req, res): Promise<void> => {
  const parsed = SimulateTokenomicsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const {
    months,
    inflationRate = 0.03,
    protocolFeeRate = 0,
    tvlGrowthRate = 0.05,
    stakingRatio = 0.2,
  } = parsed.data;

  const dataPoints = [];
  let totalSupply = BASE_TOKENOMICS.totalSupply;
  let circulatingSupply = BASE_TOKENOMICS.circulatingSupply;
  let treasuryBalance = BASE_TOKENOMICS.treasuryBalance;
  let cfgPrice = BASE_TOKENOMICS.cfgPrice;
  let tvl = 2000000000;

  const monthlyInflation = inflationRate / 12;
  const monthlyBurn = 850000;
  const monthlyTvlGrowth = tvlGrowthRate / 12;

  for (let m = 0; m <= months; m++) {
    const newTokens = totalSupply * monthlyInflation;
    const protocolRevenue = tvl * protocolFeeRate / 12;

    const vestingRelease = m < 36 ? BASE_TOKENOMICS.incentiveTokensVesting / 36 : 0;
    const teamVesting = m < 48 ? BASE_TOKENOMICS.teamVestingRemaining / 48 : 0;

    totalSupply += newTokens;
    circulatingSupply += newTokens + vestingRelease + teamVesting;
    treasuryBalance = treasuryBalance - monthlyBurn + protocolRevenue + (newTokens * 0.4 * cfgPrice);
    tvl = tvl * (1 + monthlyTvlGrowth);

    const supplyPressure = (circulatingSupply - BASE_TOKENOMICS.circulatingSupply) / BASE_TOKENOMICS.circulatingSupply;
    const demandFactor = 1 + (protocolRevenue / 100000) * 0.01;
    cfgPrice = BASE_TOKENOMICS.cfgPrice * (1 - supplyPressure * 0.3) * demandFactor;
    cfgPrice = Math.max(cfgPrice, 0.01);

    if (m % 3 === 0 || m === months) {
      dataPoints.push({
        month: m,
        totalSupply: Math.round(totalSupply),
        circulatingSupply: Math.round(circulatingSupply),
        treasuryBalance: Math.round(treasuryBalance),
        cfgPrice: Math.round(cfgPrice * 10000) / 10000,
        protocolRevenue: Math.round(protocolRevenue),
      });
    }
  }

  const treasuryRunwayMonths = treasuryBalance > 0 ? treasuryBalance / monthlyBurn : 0;

  res.json({
    dataPoints,
    finalState: {
      totalSupply: Math.round(totalSupply),
      circulatingSupply: Math.round(circulatingSupply),
      inflationRate,
      treasuryBalance: Math.round(treasuryBalance),
      teamVestingRemaining: Math.max(BASE_TOKENOMICS.teamVestingRemaining - months * (BASE_TOKENOMICS.teamVestingRemaining / 48), 0),
      ecosystemAllocation: BASE_TOKENOMICS.ecosystemAllocation,
      incentiveTokensVesting: Math.max(BASE_TOKENOMICS.incentiveTokensVesting - months * (BASE_TOKENOMICS.incentiveTokensVesting / 36), 0),
      cfgPrice,
    },
    treasuryRunwayMonths: Math.round(treasuryRunwayMonths),
  });
});

router.get("/finance/treasury", async (_req, res): Promise<void> => {
  const tvl = 2000000000;
  const protocolFeeRevenue = tvl * 0.001 / 12;
  const inflationRevenue = BASE_TOKENOMICS.totalSupply * 0.03 * 0.4 * BASE_TOKENOMICS.cfgPrice / 12;
  const grantIncome = 25000;

  const revenueStreams = [
    {
      name: "CFG Inflation (3% annual → treasury 40%)",
      monthlyAmount: Math.round(inflationRevenue),
      percentage: Math.round((inflationRevenue / (inflationRevenue + protocolFeeRevenue + grantIncome)) * 100),
      type: "inflation" as const,
    },
    {
      name: "Protocol Fees (0.1% of $2B+ TVL)",
      monthlyAmount: Math.round(protocolFeeRevenue),
      percentage: Math.round((protocolFeeRevenue / (inflationRevenue + protocolFeeRevenue + grantIncome)) * 100),
      type: "fee" as const,
    },
    {
      name: "Ecosystem Grants & Partnerships",
      monthlyAmount: grantIncome,
      percentage: Math.round((grantIncome / (inflationRevenue + protocolFeeRevenue + grantIncome)) * 100),
      type: "grant" as const,
    },
  ];

  const totalMonthlyRevenue = revenueStreams.reduce((s, r) => s + r.monthlyAmount, 0);
  const monthlyBurnRate = 850000;

  res.json({
    balance: BASE_TOKENOMICS.treasuryBalance,
    monthlyBurnRate,
    runwayMonths: Math.round(BASE_TOKENOMICS.treasuryBalance / monthlyBurnRate),
    revenueStreams,
    totalMonthlyRevenue,
  });
});

export default router;

import { useState } from "react";
import { useGetTokenomics, useSimulateTokenomics, useGetTreasuryStatus } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const COLORS = ["#06b6d4", "#22c55e", "#f59e0b", "#8b5cf6"];

export default function Finance() {
  const { data: tokenomics, isLoading: tokenomicsLoading } = useGetTokenomics();
  const { data: treasury, isLoading: treasuryLoading } = useGetTreasuryStatus();

  const [simParams, setSimParams] = useState({ months: 24, inflationRate: 0.03, protocolFeeRate: 0.001, tvlGrowthRate: 0.05, stakingRatio: 0.2 });
  const [simResult, setSimResult] = useState<Record<string, unknown> | null>(null);
  const [simLoading, setSimLoading] = useState(false);

  const simulateTokenomics = useSimulateTokenomics();

  const handleSimulate = (months: number) => {
    setSimLoading(true);
    simulateTokenomics.mutate(
      { data: { months, inflationRate: simParams.inflationRate, protocolFeeRate: simParams.protocolFeeRate, tvlGrowthRate: simParams.tvlGrowthRate, stakingRatio: simParams.stakingRatio } },
      {
        onSuccess: (r) => { setSimResult(r as Record<string, unknown>); setSimLoading(false); },
        onError: () => setSimLoading(false),
      }
    );
  };

  type DataPoint = { month: number; totalSupply: number; circulatingSupply: number; treasuryBalance: number; cfgPrice: number; protocolRevenue: number };
  const simData = simResult ? (simResult.dataPoints as DataPoint[]) : null;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Financial Coherence</h1>
          <p className="text-muted-foreground text-sm mt-1">Tokenomics Simulation &amp; Treasury Analysis — per Calcaterra &amp; Kaal, Ch. 8</p>
        </div>
        <Badge variant="outline" className="text-cyan-400 border-cyan-400/30">Ch. 8</Badge>
      </div>

      {/* Current State */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tokenomicsLoading ? Array(4).fill(null).map((_, i) => <Card key={i} className="border-border"><CardContent className="p-4 animate-pulse"><div className="h-8 bg-muted rounded" /></CardContent></Card>) : tokenomics ? [
          { label: "Total Supply", value: (tokenomics.totalSupply / 1e6).toFixed(1) + "M CFG", sub: `${((tokenomics.circulatingSupply / tokenomics.totalSupply) * 100).toFixed(0)}% circulating`, color: "text-cyan-400" },
          { label: "CFG Price", value: `$${tokenomics.cfgPrice.toFixed(4)}`, sub: "Market reference", color: "text-green-400" },
          { label: "Inflation Rate", value: `${(tokenomics.inflationRate * 100).toFixed(0)}% / yr`, sub: "3% annual per CP149", color: "text-yellow-400" },
          { label: "Treasury Balance", value: `$${(tokenomics.treasuryBalance / 1e6).toFixed(1)}M`, sub: "CFG + stables", color: "text-purple-400" },
        ].map((s, i) => (
          <Card key={i} className="border-border" data-testid={`stat-tokenomics-${i}`}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-foreground">{s.label}</div>
              <div className="text-xs text-muted-foreground">{s.sub}</div>
            </CardContent>
          </Card>
        )) : null}
      </div>

      {/* Tokenomics Simulator */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm text-foreground">Tokenomics Simulator</CardTitle>
          <p className="text-xs text-muted-foreground">Model emission schedule impact: 691.8M total supply, 3% inflation, 100M incentive tokens vesting through April 2029</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <Label className="text-xs text-muted-foreground">Inflation Rate: {(simParams.inflationRate * 100).toFixed(1)}%</Label>
              <input type="range" min={0.01} max={0.08} step={0.005} value={simParams.inflationRate} onChange={(e) => setSimParams({ ...simParams, inflationRate: Number(e.target.value) })} className="w-full mt-1" data-testid="slider-inflation" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Protocol Fee: {(simParams.protocolFeeRate * 100).toFixed(2)}%</Label>
              <input type="range" min={0} max={0.005} step={0.0002} value={simParams.protocolFeeRate} onChange={(e) => setSimParams({ ...simParams, protocolFeeRate: Number(e.target.value) })} className="w-full mt-1" data-testid="slider-protocol-fee" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">TVL Growth: {(simParams.tvlGrowthRate * 100).toFixed(0)}%/yr</Label>
              <input type="range" min={0} max={0.5} step={0.05} value={simParams.tvlGrowthRate} onChange={(e) => setSimParams({ ...simParams, tvlGrowthRate: Number(e.target.value) })} className="w-full mt-1" data-testid="slider-tvl-growth" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Staking Ratio: {(simParams.stakingRatio * 100).toFixed(0)}%</Label>
              <input type="range" min={0.05} max={0.6} step={0.05} value={simParams.stakingRatio} onChange={(e) => setSimParams({ ...simParams, stakingRatio: Number(e.target.value) })} className="w-full mt-1" data-testid="slider-staking" />
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            {[12, 24, 60].map((m) => (
              <Button key={m} size="sm" variant="outline" onClick={() => handleSimulate(m)} disabled={simLoading} className="text-cyan-400 border-cyan-400/30" data-testid={`button-simulate-${m}`}>
                {simLoading ? "Simulating..." : `Simulate ${m} months`}
              </Button>
            ))}
          </div>

          {simData && simData.length > 0 && (
            <div className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-2">Supply Curve (Total vs Circulating)</p>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={simData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#64748b" }} label={{ value: "Month", position: "insideBottom", offset: -2, fontSize: 10, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 10, fill: "#64748b" }} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
                    <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", fontSize: 11 }} formatter={(v: number) => [`${(v / 1e6).toFixed(1)}M CFG`]} />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                    <Area type="monotone" dataKey="totalSupply" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.1} name="Total Supply" />
                    <Area type="monotone" dataKey="circulatingSupply" stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} name="Circulating" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">CFG Price Projection</p>
                  <ResponsiveContainer width="100%" height={140}>
                    <LineChart data={simData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" tick={{ fontSize: 9, fill: "#64748b" }} />
                      <YAxis tick={{ fontSize: 9, fill: "#64748b" }} tickFormatter={(v) => `$${v.toFixed(3)}`} />
                      <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", fontSize: 11 }} formatter={(v: number) => [`$${v.toFixed(4)}`]} />
                      <Line type="monotone" dataKey="cfgPrice" stroke="#f59e0b" dot={false} name="CFG Price" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Treasury Balance + Protocol Revenue</p>
                  <ResponsiveContainer width="100%" height={140}>
                    <LineChart data={simData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="month" tick={{ fontSize: 9, fill: "#64748b" }} />
                      <YAxis tick={{ fontSize: 9, fill: "#64748b" }} tickFormatter={(v) => `$${(v / 1e6).toFixed(1)}M`} />
                      <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", fontSize: 11 }} formatter={(v: number) => [`$${(v / 1e6).toFixed(2)}M`]} />
                      <Line type="monotone" dataKey="treasuryBalance" stroke="#8b5cf6" dot={false} name="Treasury" />
                      <Line type="monotone" dataKey="protocolRevenue" stroke="#22c55e" dot={false} name="Monthly Revenue" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              {simResult && (
                <div className="grid grid-cols-3 gap-3">
                  <Card className="border-purple-400/20 bg-purple-400/5">
                    <CardContent className="p-3 text-center">
                      <div className="text-lg font-bold text-purple-300">{(simResult.treasuryRunwayMonths as number)} mo</div>
                      <div className="text-xs text-muted-foreground">Treasury Runway</div>
                    </CardContent>
                  </Card>
                  <Card className="border-cyan-400/20 bg-cyan-400/5">
                    <CardContent className="p-3 text-center">
                      <div className="text-lg font-bold text-cyan-300">${((simResult.finalState as Record<string, number>).cfgPrice as number)?.toFixed(4)}</div>
                      <div className="text-xs text-muted-foreground">Final CFG Price</div>
                    </CardContent>
                  </Card>
                  <Card className="border-green-400/20 bg-green-400/5">
                    <CardContent className="p-3 text-center">
                      <div className="text-lg font-bold text-green-300">{((simResult.finalState as Record<string, number>).totalSupply as number / 1e6).toFixed(1)}M</div>
                      <div className="text-xs text-muted-foreground">Final Total Supply</div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Treasury Runway */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border">
          <CardHeader><CardTitle className="text-sm">Treasury Runway</CardTitle></CardHeader>
          <CardContent>
            {treasuryLoading ? <div className="animate-pulse h-16 bg-muted rounded" /> : treasury ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-sm">Balance</span>
                  <span className="text-foreground font-bold">${(treasury.balance / 1e6).toFixed(1)}M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-sm">Monthly Burn</span>
                  <span className="text-red-400 font-bold">${(treasury.monthlyBurnRate / 1000).toFixed(0)}K/mo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-sm">Monthly Revenue</span>
                  <span className="text-green-400 font-bold">${(treasury.totalMonthlyRevenue / 1000).toFixed(0)}K/mo</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2">
                  <span className="text-foreground font-semibold text-sm">Runway</span>
                  <span className="text-purple-400 font-bold text-lg">{treasury.runwayMonths} months</span>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader><CardTitle className="text-sm">Revenue Streams</CardTitle></CardHeader>
          <CardContent>
            {treasuryLoading ? <div className="animate-pulse h-32 bg-muted rounded" /> : treasury ? (
              <div className="flex gap-4 items-center">
                <ResponsiveContainer width={120} height={120}>
                  <PieChart>
                    <Pie data={treasury.revenueStreams} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={2} dataKey="monthlyAmount">
                      {treasury.revenueStreams.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", fontSize: 11 }} formatter={(v: number) => [`$${(v / 1000).toFixed(0)}K/mo`]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2">
                  {treasury.revenueStreams.map((rs, i) => (
                    <div key={i} className="flex items-center justify-between text-xs" data-testid={`revenue-stream-${i}`}>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                        <span className="text-muted-foreground truncate max-w-28">{rs.name.split("(")[0].trim()}</span>
                      </div>
                      <span className="text-foreground font-mono">${(rs.monthlyAmount / 1000).toFixed(0)}K</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card className="border-blue-400/20 bg-blue-400/5">
        <CardContent className="p-4">
          <p className="text-xs text-blue-300 font-semibold mb-1">Textbook Reference — Calcaterra &amp; Kaal, Ch. 8</p>
          <p className="text-xs text-muted-foreground">Financial coherence requires "incentive alignment between token holders and active contributors, plus stablecoin integration for operational stability." Current model relies entirely on CFG inflation — the protocol fee simulator above models the revenue diversification Ch. 8 recommends.</p>
        </CardContent>
      </Card>
    </div>
  );
}

import { useGetGovernanceTimeline, getGetGovernanceTimelineQueryKey, useGetGovernanceAnalytics } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend
} from "recharts";
import { useState } from "react";

const TYPE_COLORS: Record<string, string> = {
  proposal: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  treasury: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  milestone: "bg-green-500/20 text-green-300 border-green-500/30",
  contributor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  pause: "bg-red-500/20 text-red-300 border-red-500/30",
};

const OUTCOME_COLORS: Record<string, string> = {
  passed: "text-green-400",
  rejected: "text-red-400",
  executed: "text-cyan-400",
  paused: "text-orange-400",
  pending: "text-yellow-400",
};

const SIGNIFICANCE_COLORS: Record<string, string> = {
  low: "border-l-muted",
  medium: "border-l-blue-500",
  high: "border-l-yellow-500",
  critical: "border-l-red-500",
};

export default function History() {
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);

  const { data: timeline, isLoading: timelineLoading } = useGetGovernanceTimeline(
    typeFilter ? { type: typeFilter } : {},
    { query: { queryKey: getGetGovernanceTimelineQueryKey({ type: typeFilter }) } }
  );
  const { data: analytics, isLoading: analyticsLoading } = useGetGovernanceAnalytics();

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Historiographic Transparency</h1>
          <p className="text-muted-foreground text-sm mt-1">Complete governance record — per Calcaterra &amp; Kaal, Ch. 9</p>
        </div>
        <Badge variant="outline" className="text-cyan-400 border-cyan-400/30">Ch. 9</Badge>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {analyticsLoading ? Array(4).fill(null).map((_, i) => <Card key={i} className="border-border"><CardContent className="p-4 animate-pulse"><div className="h-8 bg-muted rounded" /></CardContent></Card>) : analytics ? [
          { label: "Total Proposals", value: analytics.totalProposals, sub: "CP1 — CP171", color: "text-cyan-400" },
          { label: "Pass Rate", value: `${analytics.passRate.toFixed(1)}%`, sub: "Historical average", color: "text-green-400" },
          { label: "Avg Participation", value: `${analytics.avgParticipation.toFixed(1)}%`, sub: "Pre-pause era", color: "text-yellow-400" },
          { label: "Active Contributors", value: analytics.activeContributors.toLocaleString(), sub: "On-chain registered", color: "text-purple-400" },
        ].map((s, i) => (
          <Card key={i} className="border-border" data-testid={`stat-history-${i}`}>
            <CardContent className="p-4">
              <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-foreground">{s.label}</div>
              <div className="text-xs text-muted-foreground">{s.sub}</div>
            </CardContent>
          </Card>
        )) : null}
      </div>

      {/* Pre/Post Pause Comparison */}
      {analytics && (
        <Card className="border-border">
          <CardHeader><CardTitle className="text-sm">Governance Participation: Pre-Pause vs Post-Pause (CP171 Impact)</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-green-400">{analytics.prePauseAvgParticipation.toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground">Pre-Pause Average Participation</div>
                <div className="text-xs text-green-300 mt-1">CP1 — CP170</div>
              </div>
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-center">
                <div className="text-2xl font-bold text-red-400">{analytics.postPauseAvgParticipation.toFixed(1)}%</div>
                <div className="text-xs text-muted-foreground">Post-Pause Participation</div>
                <div className="text-xs text-red-300 mt-1">CP171+ (governance suspended)</div>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics.proposalsByMonth} margin={{ top: 5, right: 10, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" tick={{ fontSize: 9, fill: "#64748b" }} angle={-30} textAnchor="end" />
                <YAxis yAxisId="left" tick={{ fontSize: 9, fill: "#64748b" }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9, fill: "#64748b" }} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", fontSize: 11 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Bar yAxisId="left" dataKey="count" fill="#06b6d4" fillOpacity={0.7} name="Proposals" />
                <Bar yAxisId="right" dataKey="participation" fill="#f59e0b" fillOpacity={0.7} name="Participation %" />
                <ReferenceLine yAxisId="right" y={analytics.prePauseAvgParticipation} stroke="#22c55e" strokeDasharray="4 2" label={{ value: "Avg", fill: "#22c55e", fontSize: 9 }} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Governance Timeline (CP1 — CP172)</CardTitle>
            <div className="flex gap-1 flex-wrap">
              {["all", "proposal", "milestone", "treasury", "contributor", "pause"].map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t === "all" ? undefined : t)}
                  className={`text-xs px-2 py-1 rounded border transition-colors ${typeFilter === (t === "all" ? undefined : t) ? "border-cyan-400/50 text-cyan-400 bg-cyan-400/10" : "border-border text-muted-foreground hover:border-cyan-400/30"}`}
                  data-testid={`filter-timeline-${t}`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {timelineLoading ? (
            <div className="space-y-3">{Array(5).fill(null).map((_, i) => <div key={i} className="h-16 bg-muted rounded animate-pulse" />)}</div>
          ) : (
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-3">
                {timeline?.map((event) => (
                  <div key={event.id} className={`relative pl-12 border-l-2 ml-6 pb-3 ${SIGNIFICANCE_COLORS[event.significance]}`} data-testid={`timeline-event-${event.id}`}>
                    <div className="absolute left-[-6px] top-1 w-3 h-3 rounded-full bg-card border-2 border-cyan-400" />
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="text-xs font-mono text-muted-foreground">{event.cpNumber}</span>
                          <Badge variant="outline" className={`text-xs ${TYPE_COLORS[event.type]}`}>{event.type}</Badge>
                          {event.significance === "critical" && <Badge className="bg-red-500/20 text-red-300 text-xs">Critical</Badge>}
                          <span className={`text-xs font-semibold ${OUTCOME_COLORS[event.outcome]}`}>{event.outcome}</span>
                        </div>
                        <p className="text-sm font-semibold text-foreground">{event.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{event.description}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-xs text-muted-foreground">{new Date(event.date).toLocaleDateString("en-US", { year: "numeric", month: "short" })}</div>
                        {event.participation > 0 && <div className="text-xs text-cyan-400 mt-0.5">{event.participation.toFixed(1)}% participation</div>}
                      </div>
                    </div>
                    {event.cpNumber === "CP171" && (
                      <div className="mt-2 bg-red-500/10 border border-red-500/20 rounded p-2">
                        <p className="text-xs text-red-300 font-semibold">Values Drift Alert: Centralization Event</p>
                        <p className="text-xs text-muted-foreground">Governance paused; power transferred to CNF board. Detector flags this as critical institutional drift from founding mission.</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-blue-400/20 bg-blue-400/5">
        <CardContent className="p-4">
          <p className="text-xs text-blue-300 font-semibold mb-1">Textbook Reference — Calcaterra &amp; Kaal, Ch. 9</p>
          <p className="text-xs text-muted-foreground">Trustworthy decentralized marketplaces require "verifiable information repositories." The timeline above aggregates all CP0-CP171 proposal history with cryptographic anchoring capability — enabling institutional analytics on participation trends, treasury growth, and contributor retention that the current fragmented GitHub-based system cannot provide.</p>
        </CardContent>
      </Card>
    </div>
  );
}

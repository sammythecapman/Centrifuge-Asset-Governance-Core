import { useState } from "react";
import { useGetValuesDrift, useScoreValuesAlignment } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

const MISSION = "Centrifuge's mission is to bring finance onchain to reduce intermediary reliance, lower costs for small and medium enterprises, and create open, transparent, and efficient access to real-world asset financing for a global user base.";

export default function Values() {
  const { data: drift, isLoading: driftLoading } = useGetValuesDrift();
  const scoreAlignment = useScoreValuesAlignment();

  const [proposalTitle, setProposalTitle] = useState("");
  const [proposalDescription, setProposalDescription] = useState("");
  const [alignmentResult, setAlignmentResult] = useState<Record<string, unknown> | null>(null);

  const handleScoreAlignment = () => {
    if (!proposalTitle || !proposalDescription) return;
    scoreAlignment.mutate(
      { data: { proposalTitle, proposalDescription, missionStatement: MISSION } },
      {
        onSuccess: (result) => { setAlignmentResult(result as Record<string, unknown>); },
      }
    );
  };

  type AlignmentDimension = { name: string; score: number; rationale: string };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Transcendental Unifying Values</h1>
          <p className="text-muted-foreground text-sm mt-1">Mission alignment &amp; values drift detection — per Calcaterra &amp; Kaal, Ch. 10</p>
        </div>
        <Badge variant="outline" className="text-cyan-400 border-cyan-400/30">Ch. 10</Badge>
      </div>

      {/* Mission Statement */}
      <Card className="border-cyan-400/20 bg-cyan-400/5">
        <CardContent className="p-5">
          <p className="text-xs text-cyan-400 font-bold uppercase tracking-wider mb-2">Centrifuge Founding Mission</p>
          <p className="text-foreground text-sm leading-relaxed font-medium">{MISSION}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {["Financial Inclusion", "Decentralization", "Transparency", "Real-World Impact", "Protocol Sustainability"].map((v) => (
              <Badge key={v} variant="outline" className="text-cyan-300 border-cyan-400/30 text-xs">{v}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Values Drift Chart */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm">Values Drift Score Over Time</CardTitle>
          <p className="text-xs text-muted-foreground">Higher score = more drift from founding principles. Threshold: 30 (yellow warning), 60 (red critical)</p>
        </CardHeader>
        <CardContent>
          {driftLoading ? <div className="animate-pulse h-48 bg-muted rounded" /> : drift && (
            <>
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={drift.driftByPeriod} margin={{ top: 5, right: 20, left: 0, bottom: 30 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="period" tick={{ fontSize: 9, fill: "#64748b" }} angle={-30} textAnchor="end" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#64748b" }} />
                  <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", fontSize: 11 }} />
                  <ReferenceLine y={30} stroke="#f59e0b" strokeDasharray="4 2" label={{ value: "Warning", fill: "#f59e0b", fontSize: 9 }} />
                  <ReferenceLine y={60} stroke="#ef4444" strokeDasharray="4 2" label={{ value: "Critical", fill: "#ef4444", fontSize: 9 }} />
                  <Line type="monotone" dataKey="driftScore" stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4" }} name="Drift Score" />
                </LineChart>
              </ResponsiveContainer>

              <div className="mt-3 flex items-center justify-between">
                <div>
                  <span className="text-sm text-muted-foreground">Current drift score: </span>
                  <span className={`text-lg font-bold ${drift.currentDriftScore >= 60 ? "text-red-400" : drift.currentDriftScore >= 30 ? "text-yellow-400" : "text-green-400"}`}>
                    {drift.currentDriftScore}/100
                  </span>
                </div>
                <Badge className={`${drift.currentDriftScore >= 60 ? "bg-red-500/20 text-red-300 border-red-500/30" : "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"}`}>
                  {drift.currentDriftScore >= 60 ? "CRITICAL DRIFT" : "WARNING"}
                </Badge>
              </div>

              {/* Overall Assessment */}
              <div className="mt-3 bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                <div className="flex gap-2 items-start">
                  <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-muted-foreground">{drift.overallAssessment}</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Flagged Decisions */}
      <Card className="border-border">
        <CardHeader><CardTitle className="text-sm flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-orange-400" /> Flagged Decisions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {driftLoading ? <div className="animate-pulse h-24 bg-muted rounded" /> : drift?.flaggedDecisions.map((fd, i) => (
            <div key={i} className={`border rounded-lg p-3 ${fd.severity === "high" ? "border-red-500/30 bg-red-500/5" : "border-yellow-500/30 bg-yellow-500/5"}`} data-testid={`flagged-decision-${i}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-muted-foreground">{fd.cpNumber}</span>
                <Badge className={`text-xs ${fd.severity === "high" ? "bg-red-500/20 text-red-300" : "bg-yellow-500/20 text-yellow-300"}`}>{fd.driftType}</Badge>
                <Badge className={`text-xs ${fd.severity === "high" ? "bg-red-500/20 text-red-300" : "bg-yellow-500/20 text-yellow-300"}`}>{fd.severity}</Badge>
              </div>
              <p className="text-sm font-semibold text-foreground mb-1">{fd.title}</p>
              <p className="text-xs text-muted-foreground">{fd.explanation}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Values Alignment Scorer */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="text-sm">Proposal Values Alignment Checker</CardTitle>
          <p className="text-xs text-muted-foreground">Enter a proposal to score its alignment with Centrifuge's five core value dimensions</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Proposal Title</Label>
            <Input value={proposalTitle} onChange={(e) => setProposalTitle(e.target.value)} placeholder="Enter proposal title..." data-testid="input-values-title" />
          </div>
          <div>
            <Label>Proposal Description</Label>
            <Textarea value={proposalDescription} onChange={(e) => setProposalDescription(e.target.value)} rows={4} placeholder="Describe the proposal and how it relates to Centrifuge's mission of democratizing real-world asset financing..." data-testid="input-values-description" />
          </div>
          <Button onClick={handleScoreAlignment} disabled={scoreAlignment.isPending || !proposalTitle || !proposalDescription} data-testid="button-score-alignment">
            {scoreAlignment.isPending ? "Scoring..." : "Score Values Alignment"}
          </Button>

          {alignmentResult && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className={`text-3xl font-bold ${(alignmentResult.overallScore as number) >= 60 ? "text-green-400" : (alignmentResult.overallScore as number) >= 35 ? "text-yellow-400" : "text-red-400"}`}>
                  {alignmentResult.overallScore as number}%
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">Overall Alignment Score</div>
                  <div className={`text-xs ${(alignmentResult.overallScore as number) >= 60 ? "text-green-400" : "text-yellow-400"}`}>{alignmentResult.recommendation as string}</div>
                </div>
              </div>

              {(alignmentResult.flags as string[]).length > 0 && (
                <div className="space-y-1">
                  {(alignmentResult.flags as string[]).map((flag, i) => (
                    <div key={i} className="flex gap-2 items-start bg-yellow-500/10 border border-yellow-500/20 rounded p-2" data-testid={`flag-${i}`}>
                      <XCircle className="w-3 h-3 text-yellow-400 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-yellow-300">{flag}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2">
                {(alignmentResult.dimensions as AlignmentDimension[]).map((dim, i) => (
                  <div key={i} className="border border-border rounded p-2" data-testid={`dimension-${i}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-semibold text-foreground">{dim.name}</span>
                      <div className="flex items-center gap-1">
                        {dim.score >= 12 ? <CheckCircle2 className="w-3 h-3 text-green-400" /> : <XCircle className="w-3 h-3 text-red-400" />}
                        <span className={`text-xs font-bold ${dim.score >= 12 ? "text-green-400" : dim.score >= 7 ? "text-yellow-400" : "text-red-400"}`}>{dim.score.toFixed(1)}%</span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{dim.rationale}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-blue-400/20 bg-blue-400/5">
        <CardContent className="p-4">
          <p className="text-xs text-blue-300 font-semibold mb-1">Textbook Reference — Calcaterra &amp; Kaal, Ch. 10</p>
          <p className="text-xs text-muted-foreground">"Long-term DAO stability requires shared goals beyond formal protocol." The values alignment checker enforces this by requiring proposal authors to explicitly connect their work to the founding mission — making implicit values explicit and creating an institutional accountability mechanism the current governance system lacks.</p>
        </CardContent>
      </Card>
    </div>
  );
}

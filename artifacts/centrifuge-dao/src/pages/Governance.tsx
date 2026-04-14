import { useState } from "react";
import {
  useListProposals,
  getListProposalsQueryKey,
  useCreateProposal,
  useCastVote,
  useSimulateAttack,
  useGetReputationLeaderboard,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertTriangle, CheckCircle2, Shield, XCircle, Gavel, BookOpen, Scale, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUS_COLORS: Record<string, string> = {
  active: "text-cyan-400 border-cyan-400/30 bg-cyan-400/10",
  passed: "text-green-400 border-green-400/30 bg-green-400/10",
  rejected: "text-red-400 border-red-400/30 bg-red-400/10",
  executed: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  draft: "text-yellow-400 border-yellow-400/30 bg-yellow-400/10",
};

const BRANCH_COLORS: Record<string, string> = {
  legislative: "bg-blue-500/20 text-blue-300",
  executive: "bg-orange-500/20 text-orange-300",
  judicial: "bg-purple-500/20 text-purple-300",
};

const ATTACK_SCENARIOS = [
  { value: "whale_takeover", label: "Whale Takeover" },
  { value: "sybil_attack", label: "Sybil Attack" },
  { value: "flash_loan", label: "Flash Loan Attack" },
  { value: "low_participation", label: "Low Participation Exploit" },
];

export default function Governance() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [proposalFilter, setProposalFilter] = useState<string | undefined>(undefined);
  const [voteProposalId, setVoteProposalId] = useState<number | null>(null);
  const [voterAddress, setVoterAddress] = useState("0x7890abcdef1234567890abcdef01234567890123");
  const [tokenBalance, setTokenBalance] = useState(5000000);
  const [voteChoice, setVoteChoice] = useState<"for" | "against" | "abstain">("for");
  const [attackScenario, setAttackScenario] = useState("whale_takeover");
  const [attackResult, setAttackResult] = useState<Record<string, unknown> | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newProposal, setNewProposal] = useState({ title: "", description: "", branch: "legislative", author: "", description_mission: "" });

  const { data: proposals, isLoading: proposalsLoading } = useListProposals(
    proposalFilter ? { status: proposalFilter as "active" | "passed" | "rejected" | "executed" | "draft" } : {},
    { query: { queryKey: getListProposalsQueryKey({ status: proposalFilter as "active" | undefined }) } }
  );

  const { data: leaderboard } = useGetReputationLeaderboard();
  const castVote = useCastVote();
  const simulateAttack = useSimulateAttack();
  const createProposal = useCreateProposal();

  const handleVote = () => {
    if (!voteProposalId) return;
    castVote.mutate(
      { id: voteProposalId, data: { voterAddress, vote: voteChoice, tokenBalance } },
      {
        onSuccess: (result) => {
          queryClient.invalidateQueries({ queryKey: getListProposalsQueryKey() });
          toast({
            title: "Vote cast",
            description: `Effective voting power: ${result.effectiveVotingPower.toLocaleString()} (${(result.reputationWeight * 100).toFixed(0)}% reputation multiplier)`,
          });
        },
        onError: () => toast({ title: "Vote failed", variant: "destructive" }),
      }
    );
  };

  const handleAttackSimulation = () => {
    simulateAttack.mutate(
      { data: { scenario: attackScenario as "whale_takeover" | "sybil_attack" | "flash_loan" | "low_participation", attackerTokens: 50000000, numSybilAccounts: 50 } },
      {
        onSuccess: (result) => { setAttackResult(result as Record<string, unknown>); },
        onError: () => toast({ title: "Simulation failed", variant: "destructive" }),
      }
    );
  };

  const handleCreateProposal = () => {
    if (!newProposal.title || !newProposal.description || !newProposal.author) return;
    createProposal.mutate(
      { data: { title: newProposal.title, description: newProposal.description, branch: newProposal.branch as "legislative" | "executive" | "judicial", author: newProposal.author, description_mission: newProposal.description_mission } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListProposalsQueryKey() });
          setCreateOpen(false);
          setNewProposal({ title: "", description: "", branch: "legislative", author: "", description_mission: "" });
          toast({ title: "Proposal submitted", description: "Your proposal has entered the 14-day discussion period." });
        },
        onError: () => toast({ title: "Failed to create proposal", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Tripartite Governance</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Executive · Legislative · Judicial — per Calcaterra &amp; Kaal, Ch. 7
          </p>
        </div>
        <Badge variant="outline" className="text-cyan-400 border-cyan-400/30">Ch. 7</Badge>
      </div>

      <Tabs defaultValue="legislative">
        <TabsList className="bg-card border border-border">
          <TabsTrigger value="legislative" data-testid="tab-legislative">
            <BookOpen className="w-4 h-4 mr-1" /> Legislative
          </TabsTrigger>
          <TabsTrigger value="executive" data-testid="tab-executive">
            <Zap className="w-4 h-4 mr-1" /> Executive
          </TabsTrigger>
          <TabsTrigger value="judicial" data-testid="tab-judicial">
            <Scale className="w-4 h-4 mr-1" /> Judicial
          </TabsTrigger>
          <TabsTrigger value="attack" data-testid="tab-attack">
            <Shield className="w-4 h-4 mr-1" /> Attack Simulation
          </TabsTrigger>
        </TabsList>

        {/* LEGISLATIVE */}
        <TabsContent value="legislative" className="space-y-4">
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-muted-foreground text-sm">Filter:</span>
            {["all", "active", "passed", "rejected", "executed"].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={proposalFilter === (s === "all" ? undefined : s) ? "default" : "outline"}
                onClick={() => setProposalFilter(s === "all" ? undefined : s)}
                data-testid={`filter-${s}`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button className="ml-auto" data-testid="button-create-proposal">+ New Proposal</Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border max-w-lg">
                <DialogHeader>
                  <DialogTitle>Submit Governance Proposal</DialogTitle>
                </DialogHeader>
                <div className="space-y-3">
                  <div>
                    <Label>Title</Label>
                    <Input value={newProposal.title} onChange={(e) => setNewProposal({ ...newProposal, title: e.target.value })} placeholder="Proposal title" data-testid="input-proposal-title" />
                  </div>
                  <div>
                    <Label>Branch</Label>
                    <Select value={newProposal.branch} onValueChange={(v) => setNewProposal({ ...newProposal, branch: v })}>
                      <SelectTrigger data-testid="select-branch"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="legislative">Legislative</SelectItem>
                        <SelectItem value="executive">Executive</SelectItem>
                        <SelectItem value="judicial">Judicial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Author Address</Label>
                    <Input value={newProposal.author} onChange={(e) => setNewProposal({ ...newProposal, author: e.target.value })} placeholder="0x..." data-testid="input-author" />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea value={newProposal.description} onChange={(e) => setNewProposal({ ...newProposal, description: e.target.value })} rows={3} data-testid="input-description" />
                  </div>
                  <div>
                    <Label>Mission Alignment Statement</Label>
                    <Textarea value={newProposal.description_mission} onChange={(e) => setNewProposal({ ...newProposal, description_mission: e.target.value })} rows={2} placeholder="How does this serve Centrifuge's RWA democratization mission?" data-testid="input-mission" />
                  </div>
                  <Button onClick={handleCreateProposal} disabled={createProposal.isPending} className="w-full" data-testid="button-submit-proposal">
                    {createProposal.isPending ? "Submitting..." : "Submit Proposal"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-3">
            {proposalsLoading && <div className="text-muted-foreground text-sm">Loading proposals...</div>}
            {proposals?.map((p) => {
              const total = p.votesFor + p.votesAgainst + p.votesAbstain;
              const forPct = total > 0 ? (p.votesFor / total) * 100 : 0;
              const againstPct = total > 0 ? (p.votesAgainst / total) * 100 : 0;
              const quorumPct = Math.min((total / p.quorumRequired) * 100, 100);
              const isActive = p.status === "active";

              return (
                <Card key={p.id} className="border-border hover:border-cyan-400/30 transition-colors" data-testid={`card-proposal-${p.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono text-muted-foreground">{p.cpNumber}</span>
                        <Badge variant="outline" className={STATUS_COLORS[p.status]}>{p.status}</Badge>
                        <Badge className={`text-xs ${BRANCH_COLORS[p.branch]}`}>{p.branch}</Badge>
                        {p.valuesAlignmentScore >= 80 && <Badge className="bg-green-500/20 text-green-300 text-xs">Values {p.valuesAlignmentScore}%</Badge>}
                      </div>
                      {isActive && (
                        <Button size="sm" variant="outline" className="text-cyan-400 border-cyan-400/30 hover:bg-cyan-400/10" onClick={() => setVoteProposalId(p.id)} data-testid={`button-vote-${p.id}`}>
                          Vote
                        </Button>
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{p.title}</h3>
                    <p className="text-muted-foreground text-xs mb-3 line-clamp-2">{p.description}</p>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>For: {p.votesFor.toLocaleString()}</span>
                        <span>Against: {p.votesAgainst.toLocaleString()}</span>
                        <span>Abstain: {p.votesAbstain.toLocaleString()}</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden flex">
                        <div className="bg-green-500 h-full transition-all" style={{ width: `${forPct}%` }} />
                        <div className="bg-red-500 h-full transition-all" style={{ width: `${againstPct}%` }} />
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Quorum {quorumPct.toFixed(1)}%</span>
                        {p.quorumReached ? <span className="text-green-400">Quorum reached</span> : <span className="text-yellow-400">{((p.quorumRequired - (p.votesFor + p.votesAgainst + p.votesAbstain)) / 1e6).toFixed(1)}M CFG needed</span>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Vote Dialog */}
          {voteProposalId && (
            <Dialog open={!!voteProposalId} onOpenChange={(o) => !o && setVoteProposalId(null)}>
              <DialogContent className="bg-card border-border max-w-md">
                <DialogHeader>
                  <DialogTitle>Cast Reputation-Weighted Vote</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-lg p-3 text-xs text-cyan-300">
                    Voting power = Token Balance × Reputation Multiplier (Ch. 6). Long-term contributors earn up to 1.5x weight.
                  </div>
                  <div>
                    <Label>Voter Address</Label>
                    <Select value={voterAddress} onValueChange={setVoterAddress}>
                      <SelectTrigger data-testid="select-voter"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0x7890abcdef1234567890abcdef01234567890123">new_whale_2026 (low rep)</SelectItem>
                        <SelectItem value="0x1a2b3c4d5e6f7890abcdef1234567890abcdef01">k_fisher (high rep)</SelectItem>
                        <SelectItem value="0x5e6f7890abcdef1234567890abcdef0123456789">governance_council (high gov rep)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Token Balance (CFG): {tokenBalance.toLocaleString()}</Label>
                    <input type="range" min={100000} max={50000000} step={100000} value={tokenBalance} onChange={(e) => setTokenBalance(Number(e.target.value))} className="w-full mt-1" data-testid="slider-token-balance" />
                  </div>
                  <div className="flex gap-2">
                    {(["for", "against", "abstain"] as const).map((v) => (
                      <Button key={v} size="sm" variant={voteChoice === v ? "default" : "outline"} onClick={() => setVoteChoice(v)} className={v === "for" ? "flex-1" : v === "against" ? "flex-1 border-red-400/30 text-red-400 hover:bg-red-400/10" : "flex-1"} data-testid={`button-vote-${v}`}>
                        {v.charAt(0).toUpperCase() + v.slice(1)}
                      </Button>
                    ))}
                  </div>
                  {leaderboard?.find(l => l.address === voterAddress) && (
                    <div className="text-xs text-muted-foreground">
                      Rep. multiplier: {Math.min(leaderboard.find(l => l.address === voterAddress)!.totalReputation / 1000, 1.5).toFixed(2)}x
                      — Effective power: {(tokenBalance * Math.min(leaderboard.find(l => l.address === voterAddress)!.totalReputation / 1000, 1.5)).toLocaleString()} CFG-equiv
                    </div>
                  )}
                  <Button onClick={handleVote} disabled={castVote.isPending} className="w-full" data-testid="button-confirm-vote">
                    {castVote.isPending ? "Submitting..." : "Confirm Vote"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </TabsContent>

        {/* EXECUTIVE */}
        <TabsContent value="executive" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { title: "Staking Penalty Rules", icon: "⚡", status: "Active", desc: "Validators slashed 5% for missed signatures on governance attestations. 30-day cooldown before re-staking.", color: "text-orange-400" },
              { title: "Quorum Requirements", icon: "🎯", status: "Active", desc: "4,000,000 CFG quorum (matching existing Snapshot threshold) + minimum 50 unique reputation-holding voters.", color: "text-cyan-400" },
              { title: "48-Hour Timelock", icon: "🔒", status: "Active", desc: "All executive actions locked 48 hours after vote passage — matches existing Root contract timelock.", color: "text-blue-400" },
              { title: "Auto-Reject Threshold", icon: "🚫", status: "Active", desc: "Proposals scoring below 30% values alignment automatically rejected before community vote.", color: "text-red-400" },
              { title: "Reputation Quorum Gate", icon: "🏆", status: "Active", desc: "Minimum 25 participants with reputation > 100 must vote for quorum to count.", color: "text-purple-400" },
              { title: "Anti-Whale Cap", icon: "🐋", status: "Active", desc: "Max voting power capped at 5% of quorum (200,000 effective votes) regardless of CFG token holdings.", color: "text-yellow-400" },
            ].map((rule, i) => (
              <Card key={i} className="border-border" data-testid={`card-executive-rule-${i}`}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <span className="text-xl">{rule.icon}</span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm text-foreground">{rule.title}</span>
                        <Badge className="bg-green-500/20 text-green-300 text-xs">{rule.status}</Badge>
                      </div>
                      <p className="text-muted-foreground text-xs">{rule.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="border-orange-400/20 bg-orange-400/5">
            <CardContent className="p-4">
              <p className="text-xs text-orange-300 font-semibold mb-1">Textbook Reference — Calcaterra &amp; Kaal, Ch. 7</p>
              <p className="text-xs text-muted-foreground">Hard protocols are "automated enforcement rules that execute without human intervention." The Executive module implements this by encoding penalty, quorum, and timelock rules as smart contract conditions — no discretionary override possible.</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* JUDICIAL */}
        <TabsContent value="judicial" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {[
              { title: "Appeals Filed", value: "3", sub: "Last 90 days", color: "text-yellow-400" },
              { title: "Appeals Resolved", value: "2", sub: "Avg 8 days resolution", color: "text-green-400" },
              { title: "Overturned", value: "1", sub: "33% overturn rate", color: "text-red-400" },
            ].map((stat, i) => (
              <Card key={i} className="border-border" data-testid={`stat-judicial-${i}`}>
                <CardContent className="p-4 text-center">
                  <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-sm font-medium text-foreground">{stat.title}</div>
                  <div className="text-xs text-muted-foreground">{stat.sub}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-border">
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Gavel className="w-4 h-4" /> Appeals Process</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { step: "1. File Appeal", desc: "Any token holder with > 500 reputation can file an appeal within 48 hours of decision. Requires 10,000 CFG deposit (refunded if successful).", status: "active" },
                { step: "2. Panel Formation", desc: "3-member arbitration panel selected by reputation-weighted random selection from participants with judicial expertise tokens.", status: "active" },
                { step: "3. Review Period", desc: "7-day review period with on-chain evidence submission. Panel deliberates with full proposal history and voting records.", status: "pending" },
                { step: "4. Decision", desc: "Panel votes 2-of-3. Decision is final and executed on-chain. Overturned decisions require new proposal via legislative module.", status: "pending" },
              ].map((step, i) => (
                <div key={i} className="flex gap-3 items-start" data-testid={`step-judicial-${i}`}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${step.status === "active" ? "bg-cyan-400" : "bg-muted"}`} />
                  <div>
                    <div className="text-sm font-semibold text-foreground">{step.step}</div>
                    <div className="text-xs text-muted-foreground">{step.desc}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ATTACK SIMULATION */}
        <TabsContent value="attack" className="space-y-4">
          <Card className="border-border">
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Shield className="w-4 h-4 text-cyan-400" /> Attack Resistance Simulation</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-3 items-end">
                <div>
                  <Label>Attack Scenario</Label>
                  <Select value={attackScenario} onValueChange={setAttackScenario}>
                    <SelectTrigger className="w-48" data-testid="select-attack-scenario"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ATTACK_SCENARIOS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleAttackSimulation} disabled={simulateAttack.isPending} className="bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30" data-testid="button-run-simulation">
                  {simulateAttack.isPending ? "Simulating..." : "Run Simulation"}
                </Button>
              </div>

              {attackResult && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="border-red-500/30 bg-red-500/5">
                      <CardContent className="p-4">
                        <p className="text-xs font-bold text-red-400 mb-2">WITHOUT Reputation System</p>
                        <div className="flex items-center gap-2 mb-2">
                          {(attackResult.attackSuccessWithoutReputation as boolean) ? <XCircle className="w-5 h-5 text-red-400" /> : <CheckCircle2 className="w-5 h-5 text-green-400" />}
                          <span className={`text-sm font-bold ${(attackResult.attackSuccessWithoutReputation as boolean) ? "text-red-400" : "text-green-400"}`}>
                            Attack {(attackResult.attackSuccessWithoutReputation as boolean) ? "SUCCEEDS" : "FAILS"}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-red-300">{(attackResult.attackerEffectivePowerWithout as number).toFixed(1)}%</div>
                        <div className="text-xs text-muted-foreground">Attacker effective power</div>
                        <Progress value={attackResult.attackerEffectivePowerWithout as number} className="mt-2 h-2" />
                      </CardContent>
                    </Card>
                    <Card className="border-green-500/30 bg-green-500/5">
                      <CardContent className="p-4">
                        <p className="text-xs font-bold text-green-400 mb-2">WITH Reputation System (Ch. 6)</p>
                        <div className="flex items-center gap-2 mb-2">
                          {(attackResult.attackSuccessWithReputation as boolean) ? <XCircle className="w-5 h-5 text-red-400" /> : <CheckCircle2 className="w-5 h-5 text-green-400" />}
                          <span className={`text-sm font-bold ${(attackResult.attackSuccessWithReputation as boolean) ? "text-red-400" : "text-green-400"}`}>
                            Attack {(attackResult.attackSuccessWithReputation as boolean) ? "SUCCEEDS" : "FAILS"}
                          </span>
                        </div>
                        <div className="text-2xl font-bold text-green-300">{(attackResult.attackerEffectivePowerWith as number).toFixed(1)}%</div>
                        <div className="text-xs text-muted-foreground">Attacker effective power</div>
                        <Progress value={attackResult.attackerEffectivePowerWith as number} className="mt-2 h-2" />
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="border-border">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-semibold text-foreground">Defense Score: {attackResult.defenseScore as number}/100</span>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">{attackResult.explanation as string}</p>
                      <div className="space-y-1">
                        {(attackResult.mitigations as string[]).map((m, i) => (
                          <div key={i} className="flex gap-2 text-xs" data-testid={`mitigation-${i}`}>
                            <CheckCircle2 className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{m}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

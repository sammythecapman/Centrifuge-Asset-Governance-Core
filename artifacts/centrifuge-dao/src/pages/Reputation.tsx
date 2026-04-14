import { useGetReputationLeaderboard, getGetReputationLeaderboardQueryKey, useListParticipants, getListParticipantsQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Reputation() {
  const { data: leaderboard, isLoading: loadingLeaderboard } = useGetReputationLeaderboard({ query: { queryKey: getGetReputationLeaderboardQueryKey() }});
  const { data: participants, isLoading: loadingParticipants } = useListParticipants({ query: { queryKey: getListParticipantsQueryKey() }});

  if (loadingLeaderboard || loadingParticipants) {
    return <div className="p-8"><Skeleton className="h-96 w-full" /></div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reputation Layer</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">IDENTITY AND MERITOCRACY</p>
        </div>
        <Badge variant="outline" className="font-mono border-primary text-primary bg-primary/10">
          Ref: Ch. 2
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-card border rounded-lg overflow-hidden">
          <div className="p-4 border-b bg-muted/30">
            <h2 className="font-mono font-semibold">PARTICIPANT LEADERBOARD</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/50 font-mono text-left text-muted-foreground">
                <th className="p-4">RANK</th>
                <th className="p-4">ALIAS / ADDRESS</th>
                <th className="p-4">REPUTATION</th>
                <th className="p-4">VOTING POWER</th>
                <th className="p-4">TOP CATEGORY</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {leaderboard?.map((entry) => (
                <tr key={entry.address} className="hover:bg-muted/30">
                  <td className="p-4 font-mono">{entry.rank}</td>
                  <td className="p-4">
                    <div className="font-semibold text-primary">{entry.alias}</div>
                    <div className="text-xs text-muted-foreground font-mono">{entry.address}</div>
                  </td>
                  <td className="p-4 font-mono font-bold">{entry.totalReputation.toFixed(0)}</td>
                  <td className="p-4 font-mono">{(entry.votingPower * 100).toFixed(2)}%</td>
                  <td className="p-4 capitalize text-xs">{entry.topCategory.replace('_', ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-8">
          <div className="bg-card border rounded-lg p-6">
            <h2 className="font-mono font-semibold mb-4 text-sm">PAYOFF MATRIX (GAME THEORY)</h2>
            <div className="grid grid-cols-3 gap-1 text-xs font-mono text-center">
              <div></div>
              <div className="p-2 border-b border-muted font-semibold text-primary">COOPERATE</div>
              <div className="p-2 border-b border-muted font-semibold text-destructive">DEFECT</div>
              
              <div className="p-2 border-r border-muted font-semibold text-primary flex items-center justify-center">COOPERATE</div>
              <div className="p-4 bg-success/20 border border-success/50 text-success rounded">+REP, +REWARDS</div>
              <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded">-REP, +TEMP</div>
              
              <div className="p-2 border-r border-muted font-semibold text-destructive flex items-center justify-center">DEFECT</div>
              <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive rounded">+TEMP, -REP</div>
              <div className="p-4 bg-destructive/20 border border-destructive/50 text-destructive rounded">-REP, SLASHED</div>
            </div>
            <p className="text-xs text-muted-foreground mt-4">Nash equilibrium shifted towards cooperation via reputation weighting and slashing conditions.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

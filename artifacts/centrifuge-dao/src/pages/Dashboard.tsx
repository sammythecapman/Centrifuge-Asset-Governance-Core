import { useGetScorecard, getGetScorecardQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data, isLoading } = useGetScorecard({ query: { queryKey: getGetScorecardQueryKey() } });

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Institutional Scorecard</h1>
          <p className="text-muted-foreground mt-1 font-mono text-sm">SYSTEM WIDE ASSESSMENT (CALCATERRA & KAAL)</p>
        </div>
        <Badge variant="outline" className="font-mono border-primary text-primary bg-primary/10">
          Ref: Ch. 1 & 8
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="bg-card border p-6 rounded-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <div className="text-8xl font-black">{data.overallBefore}</div>
          </div>
          <h2 className="text-lg font-mono font-semibold text-destructive mb-2 uppercase tracking-wider">Before (Current)</h2>
          <div className="text-5xl font-black text-destructive mb-2">{data.overallBefore}<span className="text-2xl text-muted-foreground">/130</span></div>
          <p className="text-sm text-muted-foreground">Vulnerable to capture, low participation, unaligned incentives.</p>
        </div>
        
        <div className="bg-card border border-success/30 p-6 rounded-lg relative overflow-hidden shadow-[0_0_30px_rgba(22,163,74,0.1)]">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <div className="text-8xl font-black">{data.overallAfter}</div>
          </div>
          <h2 className="text-lg font-mono font-semibold text-success mb-2 uppercase tracking-wider">After (Projected)</h2>
          <div className="text-5xl font-black text-success mb-2">{data.overallAfter}<span className="text-2xl text-muted-foreground">/130</span></div>
          <p className="text-sm text-muted-foreground">Resilient, high engagement, strong cryptographic enforcement.</p>
        </div>
      </div>

      <div className="bg-card border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50 font-mono text-left">
              <th className="p-4 font-semibold text-muted-foreground">INSTITUTION</th>
              <th className="p-4 font-semibold text-muted-foreground text-center">BEFORE</th>
              <th className="p-4 font-semibold text-muted-foreground text-center">AFTER</th>
              <th className="p-4 font-semibold text-muted-foreground">JUSTIFICATION / IMPROVEMENT</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.before.map((bItem, i) => {
              const aItem = data.after.find(a => a.category === bItem.category);
              return (
                <tr key={bItem.category} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4 align-top">
                    <div className="font-semibold text-foreground mb-1">{bItem.category}</div>
                    <div className="text-xs text-muted-foreground font-mono">{bItem.institution}</div>
                  </td>
                  <td className="p-4 align-top text-center">
                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-destructive/10 text-destructive font-bold">
                      {bItem.score}
                    </div>
                  </td>
                  <td className="p-4 align-top text-center">
                    <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-success/10 text-success font-bold">
                      {aItem?.score}
                    </div>
                  </td>
                  <td className="p-4 align-top">
                    <div className="mb-2">
                      <span className="text-destructive font-mono text-xs uppercase tracking-wider mr-2">Current Issue:</span>
                      <span className="text-muted-foreground">{bItem.justification}</span>
                    </div>
                    {aItem && (
                      <div>
                        <span className="text-success font-mono text-xs uppercase tracking-wider mr-2">Resolution:</span>
                        <span className="text-foreground">{aItem.improvement}</span>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

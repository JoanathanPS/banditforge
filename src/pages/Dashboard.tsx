import { useSimulationStore } from "@/hooks/useSimulationStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, TrendingUp, Target, Activity, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { algorithmStates, status } = useSimulationStore();

  // Calculate metrics based on the current state
  const states = Object.values(algorithmStates);
  const totalImpressions = states.reduce((sum, state) => sum + state.totalPlays, 0);
  const totalClicks = states.reduce((sum, state) => sum + state.totalReward, 0);
  
  // Find the best performing algorithm
  let bestAlgorithm = null;
  let maxCtr = -1;
  let minRegret = Infinity;

  states.forEach(state => {
    const ctr = state.totalPlays > 0 ? state.totalReward / state.totalPlays : 0;
    if (ctr > maxCtr) {
      maxCtr = ctr;
      bestAlgorithm = state.config.name;
    }
    if (state.cumulativeRegret < minRegret) {
      minRegret = state.cumulativeRegret;
    }
  });

  const avgCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  const kpis = [
    { title: "Total Impressions", value: totalImpressions.toLocaleString(), icon: Activity, desc: "Across all algorithms", color: "text-blue-500" },
    { title: "Total Clicks", value: totalClicks.toLocaleString(), icon: Target, desc: "Combined rewards", color: "text-emerald-500" },
    { title: "Average CTR", value: `${avgCtr.toFixed(2)}%`, icon: TrendingUp, desc: "System-wide click rate", color: "text-indigo-500" },
    { title: "Lowest Regret", value: minRegret === Infinity ? "0" : minRegret.toFixed(2), icon: AlertTriangle, desc: "Best algorithmic performance", color: "text-amber-500" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Overview</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Monitor and analyze your Multi-Armed Bandit optimizations.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/setup">
            <Button variant="outline" className="border-primary/20 hover:bg-primary/5">
              Configure Campaign
            </Button>
          </Link>
          <Link to="/simulation">
            <Button className="bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25">
              <Play className="mr-2 h-4 w-4" />
              {status === 'idle' ? "Start Simulation" : "View Live Arena"}
            </Button>
          </Link>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.5 }}
          >
            <Card className="overflow-hidden relative bg-card/50 backdrop-blur-sm border-border/50 shadow-sm hover:shadow-md transition-shadow">
              <div className={`absolute top-0 right-0 w-32 h-32 bg-current opacity-[0.03] rounded-full blur-2xl -mr-10 -mt-10 ${kpi.color}`} />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.title}</CardTitle>
                <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{kpi.value}</div>
                <p className="text-xs text-muted-foreground mt-1">{kpi.desc}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Your latest simulation runs.</CardDescription>
          </CardHeader>
          <CardContent>
            {totalImpressions === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-4">
                  <Activity className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="font-medium text-lg">No simulations run yet</h3>
                <p className="text-sm text-muted-foreground mt-1 max-w-sm">
                  Configure your first campaign to see how different algorithms balance exploration and exploitation.
                </p>
                <Link to="/setup">
                  <Button className="mt-6" variant="secondary">
                    Create Campaign
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg border bg-background/50">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Play className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Session #1</p>
                      <p className="text-xs text-muted-foreground">Winner: {bestAlgorithm}</p>
                    </div>
                  </div>
                  <Badge variant={status === 'completed' ? "default" : "secondary"}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-primary">Algorithm Spotlight</CardTitle>
            <CardDescription>Thompson Sampling</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Thompson Sampling represents the state-of-the-art in probabilistic MAB solutions. By continually updating a Bayesian posterior distribution (Beta distribution) for each ad's true CTR, it naturally balances exploration of highly uncertain ads and exploitation of known winners.
            </p>
            <Link to="/insights">
              <Button variant="link" className="px-0 text-primary">
                Read full algorithm analysis &rarr;
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Temporary Badge component inline if shadcn badge isn't perfectly mapped
function Badge({ children, variant = "default" }: any) {
  const v = variant === "default" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${v}`}>{children}</span>
}

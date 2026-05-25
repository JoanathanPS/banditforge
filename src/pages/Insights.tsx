import { useSimulationStore } from "@/hooks/useSimulationStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, BookOpen, Lightbulb, Trophy } from "lucide-react";

export default function Insights() {
  const { algorithms, algorithmStates, ads } = useSimulationStore();
  const activeAlgorithms = algorithms.filter(algo => algorithmStates[algo.id]);
  
  // Calculate dynamic insights based on data
  const hasData = activeAlgorithms.length > 0;
  
  let winner = null;
  let loser = null;
  let optimalAd = ads[0];

  if (hasData) {
    const sorted = [...activeAlgorithms].sort((a, b) => 
      algorithmStates[a.id].cumulativeRegret - algorithmStates[b.id].cumulativeRegret
    );
    winner = sorted[0];
    loser = sorted[sorted.length - 1];
    
    optimalAd = ads.reduce((prev, current) => 
      (prev.trueCtr > current.trueCtr) ? prev : current
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-10">
      <div>
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">AI Insights & Learnings</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Understand the mathematical intuition behind the exploration-exploitation dilemma.
        </p>
      </div>

      {hasData && winner && loser && (
        <Card className="bg-primary/5 border-primary/20 backdrop-blur-sm shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Brain className="h-5 w-5" />
              Dynamic Simulation Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed">
            <p>
              In your recent simulation, <strong>{optimalAd.name}</strong> was the mathematically optimal ad with a hidden True CTR of <strong>{(optimalAd.trueCtr * 100).toFixed(1)}%</strong>.
            </p>
            <p>
              <strong>{winner.name}</strong> achieved the best performance (Lowest Regret). It successfully solved the exploration-exploitation dilemma by quickly identifying {optimalAd.name} and heavily exploiting it, while minimizing plays on sub-optimal ads.
            </p>
            <p>
              Conversely, <strong>{loser.name}</strong> performed the worst. This typically happens when an algorithm over-explores (like high Epsilon-Greedy) or relies entirely on chance (Random Baseline), missing out on the compounding rewards of the winning ad.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-blue-500" />
              Thompson Sampling
            </CardTitle>
            <CardDescription>Bayesian Posterior Probabilities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Thompson Sampling is often considered the state-of-the-art for Multi-Armed Bandits. It maintains a <strong>Beta distribution</strong> for each ad, which represents its belief about the true CTR.
            </p>
            <p>
              <strong>How it works:</strong> Every time an ad gets a click, its "Alpha" parameter increases. When it fails, its "Beta" parameter increases. In each round, the algorithm samples a random probability from each ad's Beta distribution, and picks the highest one.
            </p>
            <p className="text-muted-foreground italic">
              Because uncertain ads have wide distributions, they naturally get sampled with high values occasionally, solving exploration organically without hard-coded constants!
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" />
              UCB1 (Upper Confidence Bound)
            </CardTitle>
            <CardDescription>Optimism in the Face of Uncertainty</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              UCB1 operates on a simple but brilliant mathematical principle: instead of just looking at the average CTR, it adds an "uncertainty bonus" to ads that haven't been shown much.
            </p>
            <p>
              <strong>How it works:</strong> The formula is <code>CTR + sqrt(2 * ln(Total Plays) / Ad Plays)</code>. As the simulation progresses, the <code>ln(Total Plays)</code> numerator grows, increasing the bonus for all ads. However, the denominator <code>Ad Plays</code> shrinks the bonus for ads we play frequently.
            </p>
            <p className="text-muted-foreground italic">
              This forces the algorithm to eventually try every ad, but it quickly drops ads that prove to have terrible CTRs.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-emerald-500" />
              Epsilon-Greedy
            </CardTitle>
            <CardDescription>The Classic Heuristic</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              Epsilon-Greedy is the simplest intelligent bandit algorithm. It is highly intuitive and easy to implement in production environments like A/B testing platforms.
            </p>
            <p>
              <strong>How it works:</strong> You set a constant, ε (e.g., 0.1). 10% of the time, the algorithm explores completely randomly. The other 90% of the time, it acts greedily, picking the ad with the highest historical CTR.
            </p>
            <p className="text-muted-foreground italic">
              While effective, its main flaw is that it continues exploring randomly at a flat 10% rate forever, even if it already knows with 99.9% certainty which ad is best, leading to linear long-term regret.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-rose-500" />
              Regret Analysis
            </CardTitle>
            <CardDescription>Why we measure "Regret"</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              In Reinforcement Learning, <strong>Regret</strong> is the difference between the reward you actually got, and the reward you <em>could have gotten</em> if you had a magic oracle telling you the perfect ad from round 1.
            </p>
            <p>
              A/B testing typically incurs massive regret because it shows suboptimal variants to 50% of users during the test. Bandits minimize regret by shifting traffic to the winning ad <em>while the test is still running</em>.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

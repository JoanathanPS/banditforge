import { useState, useMemo } from "react";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Play, Pause, FastForward, SkipForward, RotateCcw, Activity } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "framer-motion";

export default function LiveSimulation() {
  const { 
    status, currentRound, totalRounds, algorithms, algorithmStates, algorithmHistory, simulationSpeedMs,
    playSimulation, pauseSimulation, stepSimulation, fastForwardSimulation, resetSimulation, setSimulationSpeed 
  } = useSimulationStore();

  const [activeTab, setActiveTab] = useState("reward");
  const [selectedAlgoDetails, setSelectedAlgoDetails] = useState(algorithms[0]?.id);

  // Memoize chart data to keep it efficient
  // We sub-sample the history for charting if it's too large to prevent UI freezing
  const chartData = useMemo(() => {
    if (!algorithms.length || !algorithmHistory[algorithms[0].id]) return [];
    
    const steps = algorithmHistory[algorithms[0].id].metricsHistory;
    const dataLen = steps.length;
    if (dataLen === 0) return [];

    // Max data points to render to keep Recharts fast
    const MAX_POINTS = 100; 
    const stride = dataLen > MAX_POINTS ? Math.ceil(dataLen / MAX_POINTS) : 1;

    const data = [];
    for (let i = 0; i < dataLen; i += stride) {
      // Include the very last point explicitly if we skip it
      const index = (i + stride >= dataLen && dataLen > 1) ? dataLen - 1 : i;
      
      const point: any = { round: steps[index].round };
      
      algorithms.forEach(algo => {
        const h = algorithmHistory[algo.id]?.metricsHistory[index];
        if (h) {
          point[`${algo.id}_reward`] = h.cumulativeReward;
          point[`${algo.id}_regret`] = h.cumulativeRegret;
          point[`${algo.id}_ctr`] = (h.ctr * 100).toFixed(2);
        }
      });
      data.push(point);
    }
    return data;
  }, [algorithmHistory, algorithms, currentRound]); // Re-run when currentRound changes

  // Format the most recent step for the selected algorithm's thinking
  const selectedHistory = algorithmHistory[selectedAlgoDetails]?.steps;
  const lastStep = selectedHistory && selectedHistory.length > 0 
    ? selectedHistory[selectedHistory.length - 1] 
    : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Algorithm Arena</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Watch algorithms balance exploration and exploitation in real-time.
          </p>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-card/50 backdrop-blur-sm border border-border/50 shadow-sm">
          <Button 
            variant={status === 'running' ? 'secondary' : 'default'} 
            size="sm" 
            className="w-10 h-10 p-0 rounded-lg"
            onClick={status === 'running' ? pauseSimulation : playSimulation}
            disabled={status === 'completed'}
          >
            {status === 'running' ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
          <Button variant="outline" size="sm" className="w-10 h-10 p-0 rounded-lg" onClick={stepSimulation} disabled={status === 'running' || status === 'completed'}>
            <SkipForward className="h-5 w-5" />
          </Button>
          <Button variant="outline" size="sm" className="w-10 h-10 p-0 rounded-lg text-emerald-500 hover:text-emerald-600" onClick={fastForwardSimulation} disabled={status === 'completed'}>
            <FastForward className="h-5 w-5" />
          </Button>
          <div className="w-[1px] h-6 bg-border mx-1"></div>
          <Button variant="ghost" size="sm" className="w-10 h-10 p-0 rounded-lg text-muted-foreground" onClick={resetSimulation}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Progress Bar & Speed */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center bg-card/30 p-4 rounded-xl border border-border/50">
        <div className="md:col-span-3 space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span>Round {currentRound.toLocaleString()}</span>
            <span className="text-muted-foreground">{totalRounds.toLocaleString()} Total</span>
          </div>
          <div className="w-full bg-secondary rounded-full h-2.5 overflow-hidden relative">
            <motion.div 
              className="bg-primary h-2.5 rounded-full" 
              initial={{ width: 0 }}
              animate={{ width: `${(currentRound / totalRounds) * 100}%` }}
              transition={{ ease: "linear", duration: 0.1 }}
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Speed: {simulationSpeedMs}ms/step</span>
          </div>
          <Slider
            value={[simulationSpeedMs]}
            min={10}
            max={1000}
            step={10}
            onValueChange={(val: any) => setSimulationSpeed(val[0])}
            className="w-full"
            disabled={status === 'completed'}
          />
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {algorithms.map((algo) => {
          const state = algorithmStates[algo.id];
          if (!state) return null;
          const ctr = state.totalPlays > 0 ? (state.totalReward / state.totalPlays) * 100 : 0;
          
          return (
            <Card key={algo.id} className={`border-l-4 transition-all ${selectedAlgoDetails === algo.id ? 'ring-2 ring-primary/20 shadow-md' : 'opacity-80 hover:opacity-100'}`} style={{ borderLeftColor: algo.color }} onClick={() => setSelectedAlgoDetails(algo.id)}>
              <CardContent className="p-4 cursor-pointer">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-sm truncate" style={{ color: algo.color }}>{algo.name}</h3>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase">Reward</p>
                    <p className="font-mono font-medium">{state.totalReward}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase">Regret</p>
                    <p className="font-mono font-medium text-amber-500">{state.cumulativeRegret.toFixed(1)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground text-[10px] uppercase">CTR</p>
                    <p className="font-mono font-medium text-emerald-500">{ctr.toFixed(1)}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <Card className="lg:col-span-2 bg-card/50 backdrop-blur-sm shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Performance Trajectory</CardTitle>
                <CardDescription>Real-time comparative metrics</CardDescription>
              </div>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-[200px]">
                <TabsList className="grid w-full grid-cols-2 h-9">
                  <TabsTrigger value="reward" className="text-xs">Reward</TabsTrigger>
                  <TabsTrigger value="regret" className="text-xs">Regret</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[350px] w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis 
                    dataKey="round" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(value) => `${value}`}
                  />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                    itemStyle={{ fontSize: '12px', fontWeight: 500 }}
                    labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                  {algorithms.map((algo) => (
                    <Line 
                      key={algo.id}
                      type="monotone" 
                      dataKey={`${algo.id}_${activeTab}`} 
                      name={algo.name}
                      stroke={algo.color} 
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4 }}
                      isAnimationActive={false} // Disable recharts animation for performance in real-time
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Algorithm Insight Panel */}
        <Card className="flex flex-col bg-card/50 backdrop-blur-sm border-primary/10">
          <CardHeader className="pb-3 border-b border-border/40">
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Algorithm Insight
            </CardTitle>
            <CardDescription>
              {algorithms.find(a => a.id === selectedAlgoDetails)?.name || "Select an algorithm"}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
            <div className="p-4 bg-muted/30 border-b border-border/40 min-h-[100px] flex flex-col justify-center">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Latest Reasoning</h4>
              <AnimatePresence mode="wait">
                <motion.p 
                  key={currentRound} // Animate when round changes
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm font-medium leading-relaxed"
                >
                  {lastStep ? lastStep.reasoning : "Waiting for simulation to start..."}
                </motion.p>
              </AnimatePresence>
            </div>
            
            <div className="p-4 flex-1">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Decision Log</h4>
              <ScrollArea className="h-[200px] pr-4">
                {selectedHistory && selectedHistory.length > 0 ? (
                  <div className="space-y-3">
                    {/* Render in reverse order to show latest first */}
                    {[...selectedHistory].reverse().slice(0, 50).map((step, idx) => (
                      <div key={idx} className="flex gap-3 text-sm">
                        <span className="text-muted-foreground font-mono text-xs w-10 shrink-0">#{step.round}</span>
                        <div className="flex-1 flex items-center justify-between">
                          <span className="truncate">{step.selectedAdId}</span>
                          <span className={`font-mono ${step.reward ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                            {step.reward ? '+1' : '0'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center mt-10">No history available.</p>
                )}
              </ScrollArea>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useSimulationStore } from "@/hooks/useSimulationStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { AlertTriangle, TrendingUp, FileText, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import Papa from "papaparse";
import jsPDF from "jspdf";
import confetti from "canvas-confetti";
import { useEffect } from "react";

export default function Analysis() {
  const { algorithms, algorithmStates, ads } = useSimulationStore();

  const activeAlgorithms = algorithms.filter(algo => algorithmStates[algo.id]);
  
  if (activeAlgorithms.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <AlertTriangle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-2xl font-bold tracking-tight">No Simulation Data</h2>
        <p className="text-muted-foreground">Run a simulation first to view the post-game analysis.</p>
      </div>
    );
  }

  // Calculate comparative metrics for the table
  const comparisonData = activeAlgorithms.map(algo => {
    const state = algorithmStates[algo.id];
    return {
      id: algo.id,
      name: algo.name,
      color: algo.color,
      reward: state.totalReward,
      regret: state.cumulativeRegret.toFixed(1),
      ctr: state.totalPlays > 0 ? ((state.totalReward / state.totalPlays) * 100).toFixed(2) + "%" : "0%",
      plays: state.totalPlays,
    };
  });

  // Calculate Ad Selection Frequency for the Stacked Bar Chart
  const adSelectionData = ads.map(ad => {
    const dataPoint: any = { adName: ad.name, trueCtr: `${(ad.trueCtr * 100).toFixed(1)}%` };
    activeAlgorithms.forEach(algo => {
      const arm = algorithmStates[algo.id].arms[ad.id];
      dataPoint[algo.id] = arm ? arm.plays : 0;
    });
    return dataPoint;
  });

  // Sort Algorithms by Best Regret (Ascending) for the Winner calculation
  const sortedByRegret = [...comparisonData].sort((a, b) => parseFloat(a.regret) - parseFloat(b.regret));
  const winner = sortedByRegret[0];

  useEffect(() => {
    // If the lowest regret algorithm has very low regret compared to random, fire confetti!
    // Since we don't have random regret guaranteed, just fire if regret < 50 for a large run.
    if (winner && parseFloat(winner.regret) < 100) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [winner]);

  const exportCSV = () => {
    const csvData = sortedByRegret.map(row => ({
      Algorithm: row.name,
      Total_Plays: row.plays,
      Total_Reward: row.reward,
      Final_CTR: row.ctr,
      Cumulative_Regret: row.regret
    }));
    
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "banditforge-results.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.text("BanditForge Simulation Report", 20, 20);
    
    doc.setFontSize(14);
    doc.text(`Winner: ${winner.name}`, 20, 35);
    doc.text(`Lowest Regret: ${winner.regret}`, 20, 45);

    doc.setFontSize(12);
    let y = 60;
    sortedByRegret.forEach((row, i) => {
      doc.text(`${i + 1}. ${row.name}: CTR = ${row.ctr} | Regret = ${row.regret}`, 20, y);
      y += 10;
    });

    doc.save("banditforge-report.pdf");
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Performance Analysis</h1>
          <p className="text-muted-foreground mt-2 text-lg">
            Deep dive into the post-simulation metrics. 
            <strong className="text-primary ml-2">Winner: {winner.name}</strong>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV} className="gap-2">
            <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
            CSV Export
          </Button>
          <Button variant="outline" onClick={exportPDF} className="gap-2">
            <FileText className="h-4 w-4 text-rose-500" />
            PDF Report
          </Button>
        </div>
      </div>

      {/* Comparison Table */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle>Algorithm Scorecard</CardTitle>
          <CardDescription>Final comparative results across all metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Algorithm</TableHead>
                <TableHead className="text-right">Total Plays</TableHead>
                <TableHead className="text-right font-bold">Total Reward (Clicks)</TableHead>
                <TableHead className="text-right text-emerald-500">Final CTR</TableHead>
                <TableHead className="text-right text-amber-500">Cumulative Regret</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedByRegret.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: row.color }} />
                    {row.name}
                  </TableCell>
                  <TableCell className="text-right">{row.plays.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-bold">{row.reward.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-emerald-500">{row.ctr}</TableCell>
                  <TableCell className="text-right text-amber-500">{row.regret}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Ad Selection Frequency (Stacked Bar) */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Ad Selection Frequency
            </CardTitle>
            <CardDescription>How often did each algorithm select each ad?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={adSelectionData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="adName" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                    labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  {activeAlgorithms.map(algo => (
                    <Bar key={algo.id} dataKey={algo.id} name={algo.name} stackId="a" fill={algo.color} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-4 text-center">
              The best algorithm should have the highest proportion of plays on the ad with the highest True CTR.
            </p>
          </CardContent>
        </Card>

        {/* Ad Dominance (Pie Chart for Winner) */}
        <Card className="bg-card/50 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <CardTitle>Winner's Distribution: {winner.name}</CardTitle>
            <CardDescription>Distribution of plays by the winning algorithm</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={ads.map(ad => {
                      const plays = algorithmStates[winner.id].arms[ad.id]?.plays || 0;
                      return { name: ad.name, value: plays, ctr: ad.trueCtr };
                    })}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                  >
                    {ads.map((ad, index) => {
                      // Color based on whether it was the best ad or not
                      const isBest = ad.trueCtr === Math.max(...ads.map(a => a.trueCtr));
                      return <Cell key={`cell-${index}`} fill={isBest ? 'hsl(var(--primary))' : `hsl(var(--muted-foreground) / 0.${5 - (index % 4)})`} />;
                    })}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

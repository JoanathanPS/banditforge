import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Play, Info } from "lucide-react";
import type { Ad } from "@/types";
import { motion } from "framer-motion";

export default function CampaignSetup() {
  const navigate = useNavigate();
  const { ads, setAds, algorithms, totalRounds, setTotalRounds, initializeSimulation } = useSimulationStore();

  const [localAds, setLocalAds] = useState<Ad[]>(ads);
  const [localRounds, setLocalRounds] = useState(totalRounds);

  const handleAddAd = () => {
    if (localAds.length >= 8) return;
    const newAd: Ad = {
      id: `ad${Date.now()}`,
      name: `Variant ${String.fromCharCode(65 + localAds.length)}`,
      trueCtr: 0.05,
    };
    setLocalAds([...localAds, newAd]);
  };

  const handleRemoveAd = (id: string) => {
    if (localAds.length <= 2) return;
    setLocalAds(localAds.filter(a => a.id !== id));
  };

  const updateAd = (id: string, updates: Partial<Ad>) => {
    setLocalAds(localAds.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const handleStartSimulation = () => {
    setAds(localAds);
    setTotalRounds(localRounds);
    initializeSimulation();
    navigate("/simulation");
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Campaign Wizard</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Configure the underlying probabilities (true CTR) for each ad creative.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Ads Setup */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="flex flex-row items-center justify-between pb-4">
              <div>
                <CardTitle>Ad Creatives</CardTitle>
                <CardDescription>Define 2-8 ads and set their hidden "True CTR"</CardDescription>
              </div>
              <Button onClick={handleAddAd} disabled={localAds.length >= 8} variant="outline" size="sm" className="gap-1">
                <Plus className="h-4 w-4" /> Add Ad
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {localAds.map((ad) => (
                <motion.div 
                  key={ad.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col sm:flex-row gap-4 p-4 border rounded-xl bg-background/50 hover:border-primary/30 transition-colors"
                >
                  <div className="flex-1 space-y-3">
                    <div className="flex justify-between items-center">
                      <Label htmlFor={`name-${ad.id}`} className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Ad Name</Label>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemoveAd(ad.id)}
                        disabled={localAds.length <= 2}
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input 
                      id={`name-${ad.id}`} 
                      value={ad.name} 
                      onChange={(e) => updateAd(ad.id, { name: e.target.value })}
                      className="bg-transparent border-border/50"
                    />
                  </div>
                  
                  <div className="flex-1 space-y-4 pt-1 sm:pt-0">
                    <div className="flex justify-between items-center">
                      <Label className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">True CTR</Label>
                      <span className="font-mono text-sm font-medium text-primary">{(ad.trueCtr * 100).toFixed(1)}%</span>
                    </div>
                    <Slider
                      value={[ad.trueCtr * 100]}
                      min={0}
                      max={20}
                      step={0.1}
                      onValueChange={(val: any) => updateAd(ad.id, { trueCtr: val[0] / 100 })}
                      className="py-1"
                    />
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1">
                      <Info className="h-3 w-3" /> Represents the actual probability of a click in the real world.
                    </p>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Environment & Algorithms */}
        <div className="space-y-6">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Environment</CardTitle>
              <CardDescription>Simulation duration</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label>Total Rounds</Label>
                  <span className="font-mono font-medium">{localRounds.toLocaleString()}</span>
                </div>
                <Slider
                  value={[localRounds]}
                  min={100}
                  max={20000}
                  step={100}
                  onValueChange={(val: any) => setLocalRounds(val[0])}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-b from-card/50 to-primary/5 backdrop-blur-sm border-primary/20">
            <CardHeader>
              <CardTitle>Algorithms</CardTitle>
              <CardDescription>Active competitors</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {algorithms.map((algo) => (
                <div key={algo.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: algo.color }} />
                    <Label htmlFor={`algo-${algo.id}`} className="font-medium">{algo.name}</Label>
                  </div>
                  <Switch id={`algo-${algo.id}`} checked={true} disabled />
                </div>
              ))}
              <p className="text-xs text-muted-foreground pt-4 border-t border-border/50">
                In this demo, all 4 baseline algorithms compete simultaneously for fair comparison.
              </p>
            </CardContent>
            <CardFooter>
              <Button onClick={handleStartSimulation} className="w-full gap-2 shadow-lg shadow-primary/20" size="lg">
                <Play className="h-4 w-4" />
                Initialize Arena
              </Button>
            </CardFooter>
          </Card>
        </div>

      </div>
    </div>
  );
}

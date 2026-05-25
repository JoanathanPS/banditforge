import { useNavigate } from "react-router-dom";
import { useSimulationStore } from "@/hooks/useSimulationStore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, ShoppingCart, Newspaper, PlayCircle, Star, Briefcase } from "lucide-react";
import { motion } from "framer-motion";

const PRESETS = [
  {
    id: "ecommerce",
    title: "E-Commerce Homepage",
    description: "Testing 5 different product promotions. High baseline CTR but subtle differences.",
    icon: ShoppingCart,
    color: "text-emerald-500",
    bgColor: "bg-emerald-500/10",
    ads: [
      { id: "e1", name: "Summer Sale", trueCtr: 0.12 },
      { id: "e2", name: "Free Shipping", trueCtr: 0.15 }, // Winner
      { id: "e3", name: "New Arrivals", trueCtr: 0.11 },
      { id: "e4", name: "Clearance", trueCtr: 0.10 },
      { id: "e5", name: "Flash Deal", trueCtr: 0.14 },
    ],
    rounds: 2000
  },
  {
    id: "news",
    title: "News Headline Testing",
    description: "Extremely low CTR environment. Finding the clickbait winner among 8 headlines.",
    icon: Newspaper,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
    ads: [
      { id: "n1", name: "Headline A", trueCtr: 0.015 },
      { id: "n2", name: "Headline B", trueCtr: 0.012 },
      { id: "n3", name: "Headline C", trueCtr: 0.021 }, // Winner
      { id: "n4", name: "Headline D", trueCtr: 0.010 },
      { id: "n5", name: "Headline E", trueCtr: 0.018 },
      { id: "n6", name: "Headline F", trueCtr: 0.009 },
      { id: "n7", name: "Headline G", trueCtr: 0.011 },
      { id: "n8", name: "Headline H", trueCtr: 0.014 },
    ],
    rounds: 5000
  },
  {
    id: "startup",
    title: "SaaS Landing Page",
    description: "Testing 3 distinct value propositions. One is clearly superior.",
    icon: Briefcase,
    color: "text-indigo-500",
    bgColor: "bg-indigo-500/10",
    ads: [
      { id: "s1", name: "Save Time", trueCtr: 0.05 },
      { id: "s2", name: "Make Money", trueCtr: 0.18 }, // Winner
      { id: "s3", name: "Reduce Risk", trueCtr: 0.04 },
    ],
    rounds: 1000
  },
  {
    id: "entertainment",
    title: "Streaming Thumbnail",
    description: "Testing 4 poster images for a new movie. Two are highly competitive.",
    icon: PlayCircle,
    color: "text-rose-500",
    bgColor: "bg-rose-500/10",
    ads: [
      { id: "v1", name: "Action Shot", trueCtr: 0.08 },
      { id: "v2", name: "Actor Face", trueCtr: 0.12 }, // Winner
      { id: "v3", name: "Mysterious", trueCtr: 0.11 }, // Close second
      { id: "v4", name: "Text Heavy", trueCtr: 0.03 },
    ],
    rounds: 3000
  },
  {
    id: "gaming",
    title: "Mobile Game Ads",
    description: "High variance environment. 6 completely different creative directions.",
    icon: Star,
    color: "text-amber-500",
    bgColor: "bg-amber-500/10",
    ads: [
      { id: "g1", name: "Gameplay", trueCtr: 0.09 },
      { id: "g2", name: "CGI Trailer", trueCtr: 0.06 },
      { id: "g3", name: "Influencer", trueCtr: 0.14 }, // Winner
      { id: "g4", name: "Fake UI", trueCtr: 0.10 },
      { id: "g5", name: "Meme", trueCtr: 0.12 },
      { id: "g6", name: "Fail Compilation", trueCtr: 0.13 },
    ],
    rounds: 4000
  },
  {
    id: "education",
    title: "Course Upsell",
    description: "A/B Testing paradigm (2 options). See how bandits beat traditional A/B tests.",
    icon: BookOpen,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
    ads: [
      { id: "ed1", name: "Discount Offer", trueCtr: 0.08 },
      { id: "ed2", name: "Bonus Content", trueCtr: 0.09 }, // Slight Winner
    ],
    rounds: 10000
  }
];

export default function Library() {
  const navigate = useNavigate();
  const { setAds, setTotalRounds, initializeSimulation } = useSimulationStore();

  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    setAds(preset.ads);
    setTotalRounds(preset.rounds);
    initializeSimulation();
    navigate("/simulation");
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-10">
      <div>
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Scenario Library</h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Load realistic, pre-configured environments designed to test algorithmic limits.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PRESETS.map((preset, i) => (
          <motion.div
            key={preset.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
          >
            <Card className="h-full flex flex-col hover:border-primary/50 transition-colors bg-card/50 backdrop-blur-sm shadow-sm group">
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${preset.bgColor}`}>
                    <preset.icon className={`h-5 w-5 ${preset.color}`} />
                  </div>
                  <CardTitle className="text-lg">{preset.title}</CardTitle>
                </div>
                <CardDescription>{preset.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between items-center bg-background/50 p-2 rounded">
                    <span>Candidates</span>
                    <span className="font-medium text-foreground">{preset.ads.length} Ads</span>
                  </div>
                  <div className="flex justify-between items-center bg-background/50 p-2 rounded">
                    <span>Duration</span>
                    <span className="font-medium text-foreground">{preset.rounds.toLocaleString()} Rounds</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all" 
                  variant="secondary"
                  onClick={() => handleLoadPreset(preset)}
                >
                  Load Scenario
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

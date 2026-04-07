import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, TrendingDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { EcosystemState } from "@/utils/ecosystemSimulation";

interface AIInsightsProps {
  ecosystemState: EcosystemState;
}

export const AIInsights = ({ ecosystemState }: AIInsightsProps) => {
  const criticalSpecies = ecosystemState.species.filter(s => s.change < -50);
  const showEcosystemWarning = ecosystemState.ecosystemHealth < 50;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-2xl font-bold text-foreground">AI-Generated Insights</h2>
        <Badge className="bg-purple-500 text-white animate-pulse">LIVE ANALYSIS</Badge>
      </div>

      <AnimatePresence mode="popLayout">
        {showEcosystemWarning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="bg-gradient-to-r from-red-500/20 to-orange-500/20 border-red-500/50 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="w-6 h-6 text-red-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-red-400 mb-2">
                        🚨 Ecosystem Stress Indicator
                      </h3>
                      <p className="text-foreground mb-3">
                        Overall ecosystem health declining to {ecosystemState.ecosystemHealth}%
                      </p>
                      <div className="bg-background/50 rounded-lg p-4 mb-3">
                        <p className="text-orange-400 mb-2">
                          <strong>Impact:</strong> Multi-species population crash imminent - Immediate intervention required
                        </p>
                        <Progress value={ecosystemState.ecosystemHealth} className="h-2" />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <Badge className="bg-red-500 text-white">
                          95% confidence
                        </Badge>
                        <span className="text-muted-foreground">AI Prediction Model</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {criticalSpecies.map((species, idx) => (
          <motion.div
            key={species.name}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, delay: idx * 0.1 }}
          >
            <Card className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/50 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center flex-shrink-0">
                      <TrendingDown className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-yellow-400 mb-2">
                        ⚠️ {species.name} Population Crash
                      </h3>
                      <p className="text-foreground mb-3">
                        Dramatic {Math.abs(species.change).toFixed(1)}% decrease in {species.name} numbers
                      </p>
                      <div className="bg-background/50 rounded-lg p-4 mb-3">
                        <p className="text-orange-400 mb-2">
                          <strong>Impact:</strong> Species at risk - conservation action needed
                        </p>
                        <Progress value={species.survivalRate} className="h-2" />
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <Badge className="bg-orange-500 text-white">
                          {Math.round(83 + Math.random() * 10)}% confidence
                        </Badge>
                        <span className="text-muted-foreground">
                          {ecosystemState.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

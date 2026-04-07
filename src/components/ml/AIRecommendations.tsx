import { Card, CardContent } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PredictionResult } from "@/utils/mlModel";

interface AIRecommendationsProps {
  prediction: PredictionResult;
}

export const AIRecommendations = ({ prediction }: AIRecommendationsProps) => {
  const recommendations = [];

  if (prediction.fishCount < 700) {
    recommendations.push({
      text: "Consider environmental restoration measures to improve fish population",
      priority: "high"
    });
  }

  if (prediction.diversity < 6) {
    recommendations.push({
      text: "Implement biodiversity conservation programs to increase species variety",
      priority: "medium"
    });
  }

  if (prediction.confidence < 85) {
    recommendations.push({
      text: "Environmental parameters are outside optimal ranges - adjust conditions for better predictions",
      priority: "low"
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      text: "Environmental conditions are optimal - maintain current parameters",
      priority: "success"
    });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">AI Recommendations</h2>
      <div className="grid md:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {recommendations.map((rec, idx) => (
            <motion.div
              key={rec.text}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={`bg-green-500/10 backdrop-blur-sm border ${
                rec.priority === 'high' ? 'border-red-400/50' :
                rec.priority === 'medium' ? 'border-yellow-400/50' :
                rec.priority === 'success' ? 'border-green-400/50' :
                'border-blue-400/50'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="w-5 h-5 text-green-400" />
                    </div>
                    <p className="text-foreground">{rec.text}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

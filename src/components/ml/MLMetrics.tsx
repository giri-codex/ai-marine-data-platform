import { Card, CardContent } from "@/components/ui/card";
import { Brain, Layers, Target, Fish, TrendingUp, Weight } from "lucide-react";
import { motion } from "framer-motion";
import { PredictionResult } from "@/utils/mlModel";

interface MLMetricsProps {
  prediction: PredictionResult;
}

export const MLMetrics = ({ prediction }: MLMetricsProps) => {
  const metrics = [
    { icon: Brain, label: "Algorithm", value: "Random Forest", color: "text-purple-400" },
    { icon: Layers, label: "Features", value: "7", color: "text-blue-400" },
    { icon: Target, label: "Confidence", value: `${prediction.confidence}%`, color: "text-green-400" },
    { icon: Fish, label: "Predicted Fish", value: prediction.fishCount.toString(), color: "text-cyan-400" },
    { icon: TrendingUp, label: "Species Diversity", value: prediction.diversity.toFixed(1), color: "text-orange-400" },
    { icon: Weight, label: "Biomass", value: `${prediction.biomass.toFixed(1)}t`, color: "text-purple-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
        >
          <Card className="bg-card/50 backdrop-blur-sm border border-border">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <metric.icon className={`w-4 h-4 ${metric.color}`} />
                <span className="text-xs text-muted-foreground">{metric.label}</span>
              </div>
              <motion.p
                key={metric.value}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className={`text-xl font-bold ${metric.color}`}
              >
                {metric.value}
              </motion.p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

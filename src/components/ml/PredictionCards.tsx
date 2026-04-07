import { Card, CardContent } from "@/components/ui/card";
import { Fish, TrendingUp, Weight } from "lucide-react";
import { motion } from "framer-motion";
import { PredictionResult } from "@/utils/mlModel";

interface PredictionCardsProps {
  prediction: PredictionResult;
}

export const PredictionCards = ({ prediction }: PredictionCardsProps) => {
  const statusColors = {
    'excellent': 'text-green-400 border-green-400/50',
    'good': 'text-green-400 border-green-400/50',
    'average': 'text-yellow-400 border-yellow-400/50',
    'below-average': 'text-red-400 border-red-400/50',
    'poor': 'text-red-400 border-red-400/50',
    'limited': 'text-orange-400 border-orange-400/50',
  };

  const statusLabels = {
    'excellent': 'Excellent',
    'good': 'Good',
    'average': 'Average',
    'below-average': 'Below Average',
    'poor': 'Poor',
    'limited': 'Limited Diversity',
  };

  const cards = [
    {
      icon: Fish,
      title: "Predicted Fish Count",
      value: prediction.fishCount.toLocaleString(),
      status: statusLabels[prediction.status],
      color: statusColors[prediction.status],
    },
    {
      icon: TrendingUp,
      title: "Species Diversity",
      value: prediction.diversity.toFixed(1),
      status: statusLabels[prediction.diversityStatus],
      color: statusColors[prediction.diversityStatus],
    },
    {
      icon: Weight,
      title: "Total Biomass",
      value: `${prediction.biomass.toFixed(1)}t`,
      status: `${prediction.confidence}% Confidence`,
      color: 'text-green-400 border-green-400/50',
    },
  ];

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.title}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className={`bg-card/50 backdrop-blur-sm border ${card.color.split(' ')[1]}`}>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <card.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground">{card.title}</h3>
              </div>
              <motion.p
                key={card.value}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                className="text-4xl font-bold text-foreground"
              >
                {card.value}
              </motion.p>
              <p className={`text-sm font-medium ${card.color.split(' ')[0]}`}>
                ~ {card.status}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
};

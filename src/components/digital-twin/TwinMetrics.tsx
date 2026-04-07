import { Card, CardContent } from "@/components/ui/card";
import { Clock, Activity, BarChart3, Fish, Thermometer, Droplet } from "lucide-react";
import { motion } from "framer-motion";

interface TwinMetricsProps {
  timeSteps: number;
  ecosystemHealth: number;
  biodiversityIndex: number;
  totalFish: number;
  temperature: number;
  oxygen: number;
}

export const TwinMetrics = ({
  timeSteps,
  ecosystemHealth,
  biodiversityIndex,
  totalFish,
  temperature,
  oxygen
}: TwinMetricsProps) => {
  const metrics = [
    { icon: Clock, label: "Time Steps", value: timeSteps.toString(), color: "text-cyan-400" },
    { 
      icon: Activity, 
      label: "Ecosystem Health", 
      value: `${ecosystemHealth}%`, 
      color: ecosystemHealth > 60 ? "text-green-400" : ecosystemHealth > 35 ? "text-orange-400" : "text-red-400"
    },
    { icon: BarChart3, label: "Biodiversity Index", value: biodiversityIndex.toFixed(2), color: "text-yellow-400" },
    { icon: Fish, label: "Total Fish", value: totalFish.toLocaleString(), color: "text-cyan-400" },
    { icon: Thermometer, label: "Water Temp", value: `${temperature.toFixed(1)}°C`, color: "text-red-400" },
    { icon: Droplet, label: "Oxygen", value: `${oxygen.toFixed(1)} mg/L`, color: "text-purple-400" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {metrics.map((metric, index) => (
        <motion.div
          key={metric.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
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
                className={`text-2xl font-bold ${metric.color}`}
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

import { Card, CardContent } from "@/components/ui/card";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { motion } from "framer-motion";
import { SpeciesData } from "@/utils/ecosystemSimulation";

interface SpeciesCardsProps {
  species: SpeciesData[];
}

export const SpeciesCards = ({ species }: SpeciesCardsProps) => {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-foreground">Species Population Details</h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {species.map((s, idx) => {
          const isWarning = s.change < -10;
          const borderColor = isWarning ? "border-red-500/50" : "border-border";
          const changeColor = s.change < 0 ? "text-red-400" : s.change > 0 ? "text-green-400" : "text-yellow-400";
          const TrendIcon = s.change < 0 ? TrendingDown : s.change > 0 ? TrendingUp : Minus;
          
          return (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={`bg-card/50 backdrop-blur-sm border ${borderColor} hover:border-primary/50 transition-colors`}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-2xl">{s.icon}</span>
                        <h3 className="font-bold text-foreground">{s.name}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground italic">{s.scientificName}</p>
                    </div>
                    <motion.div 
                      key={s.change}
                      initial={{ scale: 1.2 }}
                      animate={{ scale: 1 }}
                      className={`flex items-center gap-1 ${changeColor} font-bold`}
                    >
                      <TrendIcon className="w-4 h-4" />
                      {s.change > 0 ? '+' : ''}{s.change.toFixed(1)}%
                    </motion.div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Population</p>
                      <motion.p 
                        key={s.population}
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        className="font-bold text-foreground"
                      >
                        {s.population.toLocaleString()}
                      </motion.p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Biomass</p>
                      <motion.p 
                        key={s.biomass}
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        className="font-bold text-foreground"
                      >
                        {s.biomass.toLocaleString()} kg
                      </motion.p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Survival Rate</p>
                      <motion.p 
                        key={s.survivalRate}
                        initial={{ scale: 1.1 }}
                        animate={{ scale: 1 }}
                        className={`font-bold ${s.survivalRate > 70 ? 'text-green-400' : s.survivalRate > 50 ? 'text-yellow-400' : 'text-red-400'}`}
                      >
                        {s.survivalRate}%
                      </motion.p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Optimal Conditions</p>
                      <p className="text-xs text-foreground">
                        {s.optimalTemp[0]}-{s.optimalTemp[1]}°C
                        <br />
                        pH {s.optimalPH[0]}-{s.optimalPH[1]}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

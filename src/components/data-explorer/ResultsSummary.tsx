import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Database, Fish, Network, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { fetchBiodiversityStats } from "@/services/marineApi";

interface ResultsSummaryProps {
  onExport: (format: string) => void;
}

export const ResultsSummary = ({ onExport }: ResultsSummaryProps) => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalRecords: 0,
    uniqueSpecies: 0,
    obisRecords: 0,
    gbifRecords: 0,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const result = await fetchBiodiversityStats(15.0, 75.0);
        if (result) {
          setStats(result);
        }
      } catch (err) {
        console.error("Error fetching summary stats:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const statCards = [
    { label: "Total Records", value: loading ? "..." : stats.totalRecords.toLocaleString(), icon: Database, color: "from-primary to-cyan-400" },
    { label: "Unique Species", value: loading ? "..." : stats.uniqueSpecies.toLocaleString(), icon: Fish, color: "from-purple-500 to-pink-500" },
    { label: "OBIS Records", value: loading ? "..." : stats.obisRecords.toLocaleString(), icon: Network, color: "from-green-500 to-emerald-400" },
    { label: "GBIF Records", value: loading ? "..." : stats.gbifRecords.toLocaleString(), icon: Network, color: "from-orange-500 to-yellow-500" },
  ];

  return (
    <div className="space-y-6">
      <Card className="bg-card/80 backdrop-blur-xl border-border p-6">
        <h3 className="text-lg font-semibold text-foreground mb-4">Results Summary</h3>
        {loading && (
          <div className="flex items-center gap-2 mb-4">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span className="text-xs text-muted-foreground">Fetching from OBIS & GBIF...</span>
          </div>
        )}
        <div className="space-y-4">
          {statCards.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="bg-background/50 rounded-lg p-4 border border-border"
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center flex-shrink-0`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      <Card className="bg-card/80 backdrop-blur-xl border-border p-6">
        <h3 className="text-sm font-semibold text-foreground mb-3">Data Sources</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">OBIS API</span>
            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
              Live
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">GBIF API</span>
            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
              Live
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Open-Meteo</span>
            <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
              Live
            </Badge>
          </div>
        </div>
      </Card>

      <Card className="bg-card/80 backdrop-blur-xl border-border p-6">
        <h3 className="text-sm font-semibold text-foreground mb-3">Export Data</h3>
        <div className="space-y-2">
          <Button variant="outline" className="w-full justify-start gap-2" onClick={() => onExport("csv")}>
            <Download className="w-4 h-4" /> Export as CSV
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={() => onExport("json")}>
            <Download className="w-4 h-4" /> Export as JSON
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={() => onExport("kml")}>
            <Download className="w-4 h-4" /> Export as KML
          </Button>
        </div>
      </Card>
    </div>
  );
};

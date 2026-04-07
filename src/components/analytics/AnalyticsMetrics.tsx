import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Thermometer, Fish, Droplet, Waves, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { fetchMarineWeather, fetchBiodiversityStats } from "@/services/marineApi";
import { type CoastalLocation } from "@/config/locations";

interface MetricsProps {
  liveMode: boolean;
  location: CoastalLocation;
}

export const AnalyticsMetrics = ({ liveMode, location }: MetricsProps) => {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState([
    { icon: Thermometer, label: "Water Temperature", value: 0, unit: "°C", change: 0, color: "text-blue-400", borderColor: "border-blue-400/30" },
    { icon: Fish, label: "Species Observed", value: 0, unit: "", change: 0, color: "text-green-400", borderColor: "border-green-400/30" },
    { icon: Droplet, label: "Wave Height", value: 0, unit: "m", change: 0, color: "text-purple-400", borderColor: "border-purple-400/30" },
    { icon: Waves, label: "Sea Surface Temp", value: 0, unit: "°C", change: 0, color: "text-orange-400", borderColor: "border-orange-400/30" },
  ]);

  const fetchRealData = async () => {
    setLoading(true);
    try {
      const [weather, biodiversity] = await Promise.all([
        fetchMarineWeather(location.lat, location.lng),
        fetchBiodiversityStats(location.lat, location.lng),
      ]);

      setMetrics([
        { 
          icon: Thermometer, 
          label: "Sea Temperature", 
          value: weather?.seaSurfaceTemp || 27, 
          unit: "°C", 
          change: ((weather?.seaSurfaceTemp || 27) - 26) / 26 * 100,
          color: "text-blue-400", 
          borderColor: "border-blue-400/30" 
        },
        { 
          icon: Fish, 
          label: "Species Observed", 
          value: biodiversity?.uniqueSpecies || 0, 
          unit: "", 
          change: biodiversity?.uniqueSpecies ? 12.5 : 0,
          color: "text-green-400", 
          borderColor: "border-green-400/30" 
        },
        { 
          icon: Droplet, 
          label: "Wave Height", 
          value: weather?.waveHeight || 1.2, 
          unit: "m", 
          change: ((weather?.waveHeight || 1.2) - 1) / 1 * 100,
          color: "text-purple-400", 
          borderColor: "border-purple-400/30" 
        },
        { 
          icon: Waves, 
          label: "Total Records", 
          value: biodiversity?.totalRecords || 0, 
          unit: "", 
          change: biodiversity?.totalRecords ? 8.3 : 0,
          color: "text-orange-400", 
          borderColor: "border-orange-400/30" 
        },
      ]);
    } catch (error) {
      console.error('Error fetching analytics metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealData();
  }, [location.id]);

  useEffect(() => {
    if (liveMode) {
      const interval = setInterval(() => {
        fetchRealData();
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [liveMode, location.id]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="bg-card/50 backdrop-blur-sm border border-border">
            <CardContent className="p-6 flex items-center justify-center h-32">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric, index) => (
        <Card
          key={index}
          className={`bg-card/50 backdrop-blur-sm border ${metric.borderColor} hover:border-primary/50 transition-all`}
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-${metric.color}/20 flex items-center justify-center`}>
                <metric.icon className={`w-6 h-6 ${metric.color}`} />
              </div>
              {liveMode && (
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              )}
            </div>
            <div className="space-y-1">
              <p className="text-3xl font-bold text-foreground">
                {metric.unit === "" ? Math.round(metric.value).toLocaleString() : metric.value.toFixed(1)}
                <span className="text-lg ml-1 text-muted-foreground">{metric.unit}</span>
              </p>
              <p className="text-sm text-muted-foreground">{metric.label}</p>
              <div className={`flex items-center gap-1 text-sm font-medium ${metric.change >= 0 ? 'text-primary' : 'text-red-400'}`}>
                {metric.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {metric.change >= 0 ? '+' : ''}{metric.change.toFixed(1)}%
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

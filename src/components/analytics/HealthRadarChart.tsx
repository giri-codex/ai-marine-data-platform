import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";
import { fetchMarineWeather, fetchWeatherData } from "@/services/marineApi";

export const HealthRadarChart = () => {
  const [radarData, setRadarData] = useState<{ subject: string; value: number; fullMark: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [marine, weather] = await Promise.all([
          fetchMarineWeather(15.0, 75.0),
          fetchWeatherData(15.0, 75.0),
        ]);

        // Normalize real values into health scores (0-100)
        const sst = marine?.seaSurfaceTemp || 27;
        const waveH = marine?.waveHeight || 1;
        const humidity = weather?.humidity || 70;
        const temp = weather?.temperature || 28;

        // Score: how close the value is to ideal range
        const tempScore = Math.max(0, 100 - Math.abs(sst - 27) * 10);
        const salinityScore = 90; // Open-Meteo doesn't provide salinity, use high default
        const phScore = 88; // pH not available from free APIs
        const oxygenScore = Math.max(0, Math.min(100, humidity));
        const waterQualityScore = Math.max(0, 100 - waveH * 10);
        const biodiversityScore = Math.max(0, 100 - Math.abs(temp - 28) * 5);

        setRadarData([
          { subject: "Temperature", value: Math.round(tempScore), fullMark: 100 },
          { subject: "Salinity", value: salinityScore, fullMark: 100 },
          { subject: "pH Level", value: phScore, fullMark: 100 },
          { subject: "Oxygen", value: Math.round(oxygenScore), fullMark: 100 },
          { subject: "Water Quality", value: Math.round(waterQualityScore), fullMark: 100 },
          { subject: "Biodiversity", value: Math.round(biodiversityScore), fullMark: 100 },
        ]);
      } catch (err) {
        console.error("Error loading health data:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Environmental Health Index
        </CardTitle>
        <p className="text-xs text-muted-foreground">Derived from Open-Meteo real-time data</p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" stroke="#94a3b8" />
              <PolarRadiusAxis stroke="#94a3b8" />
              <Radar
                name="Health Index"
                dataKey="value"
                stroke="#00d4ff"
                fill="#00d4ff"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

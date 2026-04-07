import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from "recharts";
import { MLParams } from "@/utils/mlModel";

interface CorrelationsRadarProps {
  params: MLParams;
}

export const CorrelationsRadar = ({ params }: CorrelationsRadarProps) => {
  const normalizeValue = (value: number, min: number, max: number): number => {
    return ((value - min) / (max - min)) * 100;
  };

  const data = [
    { 
      subject: "Temperature", 
      value: normalizeValue(params.temperature, 20, 32),
      fullMark: 100 
    },
    { 
      subject: "Oxygen", 
      value: normalizeValue(params.oxygen, 4, 8),
      fullMark: 100 
    },
    { 
      subject: "Turbidity", 
      value: normalizeValue(params.turbidity, 0, 10),
      fullMark: 100 
    },
    { 
      subject: "pH Level", 
      value: normalizeValue(params.ph, 7.5, 8.5),
      fullMark: 100 
    },
    { 
      subject: "Salinity", 
      value: normalizeValue(params.salinity, 30, 37),
      fullMark: 100 
    },
    { 
      subject: "Nutrient Level", 
      value: normalizeValue(params.nutrients, 10, 80),
      fullMark: 100 
    },
  ];

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Environmental Parameter Correlations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="subject" stroke="#94a3b8" />
            <PolarRadiusAxis stroke="#94a3b8" domain={[0, 100]} />
            <Radar 
              name="Parameters" 
              dataKey="value" 
              stroke="#00d4ff" 
              fill="#00ff9d" 
              fillOpacity={0.3}
              strokeWidth={2}
            />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

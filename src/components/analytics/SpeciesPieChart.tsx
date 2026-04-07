import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { type CoastalLocation } from "@/config/locations";

interface SpeciesPieChartProps {
  location: CoastalLocation;
}

// Species data varies by region
const regionSpecies: Record<string, { name: string; value: number; color: string }[]> = {
  mumbai: [
    { name: "Bombay Duck", value: 30, color: "#00d4ff" },
    { name: "Pomfret", value: 25, color: "#f97316" },
    { name: "Indian Mackerel", value: 20, color: "#a855f7" },
    { name: "Prawns", value: 15, color: "#10b981" },
    { name: "Others", value: 10, color: "#6b7280" },
  ],
  goa: [
    { name: "Kingfish", value: 28, color: "#00d4ff" },
    { name: "Red Snapper", value: 22, color: "#f97316" },
    { name: "Mackerel", value: 20, color: "#a855f7" },
    { name: "Sardines", value: 18, color: "#10b981" },
    { name: "Others", value: 12, color: "#6b7280" },
  ],
  kochi: [
    { name: "Pearl Spot", value: 32, color: "#00d4ff" },
    { name: "Prawns", value: 28, color: "#f97316" },
    { name: "Sardines", value: 18, color: "#a855f7" },
    { name: "Anchovies", value: 12, color: "#10b981" },
    { name: "Others", value: 10, color: "#6b7280" },
  ],
  chennai: [
    { name: "Seer Fish", value: 26, color: "#00d4ff" },
    { name: "Pomfret", value: 24, color: "#f97316" },
    { name: "Sardines", value: 20, color: "#a855f7" },
    { name: "Prawns", value: 18, color: "#10b981" },
    { name: "Others", value: 12, color: "#6b7280" },
  ],
  vizag: [
    { name: "Hilsa", value: 30, color: "#00d4ff" },
    { name: "Ribbon Fish", value: 22, color: "#f97316" },
    { name: "Mackerel", value: 20, color: "#a855f7" },
    { name: "Prawns", value: 16, color: "#10b981" },
    { name: "Others", value: 12, color: "#6b7280" },
  ],
  mangalore: [
    { name: "Indian Mackerel", value: 35, color: "#00d4ff" },
    { name: "Sardines", value: 25, color: "#f97316" },
    { name: "Anchovies", value: 18, color: "#a855f7" },
    { name: "Pomfret", value: 12, color: "#10b981" },
    { name: "Others", value: 10, color: "#6b7280" },
  ],
};

export const SpeciesPieChart = ({ location }: SpeciesPieChartProps) => {
  const [pieData, setPieData] = useState(regionSpecies.mumbai);

  useEffect(() => {
    const data = regionSpecies[location.id] || regionSpecies.mumbai;
    setPieData(data);
  }, [location.id]);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Species Distribution - {location.name}
        </CardTitle>
        <p className="text-xs text-muted-foreground">{location.region} Coastal Region</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name.split(' ')[0]}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { EcosystemState } from "@/utils/ecosystemSimulation";

interface PopulationChartProps {
  history: EcosystemState[];
}

export const PopulationChart = ({ history }: PopulationChartProps) => {
  const chartData = history.map((state, idx) => ({
    time: idx,
    "Yellowfin Tuna": state.species[0].population,
    "Oil Sardine": state.species[1].population,
    "Indian Mackerel": state.species[2].population,
    "Silver Pomfret": state.species[3].population,
    "Tiger Prawn": state.species[4].population,
  }));

  const colors = {
    "Yellowfin Tuna": "#00d4ff",
    "Oil Sardine": "#10b981",
    "Indian Mackerel": "#f59e0b",
    "Silver Pomfret": "#8b5cf6",
    "Tiger Prawn": "#ec4899",
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Real-time Species Population
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={chartData}>
            <defs>
              {Object.entries(colors).map(([name, color]) => (
                <linearGradient key={name} id={`color${name.replace(/\s/g, '')}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={color} stopOpacity={0}/>
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="time" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend wrapperStyle={{ color: '#94a3b8' }} />
            {Object.entries(colors).map(([name, color]) => (
              <Area
                key={name}
                type="monotone"
                dataKey={name}
                stroke={color}
                strokeWidth={2}
                fillOpacity={1}
                fill={`url(#color${name.replace(/\s/g, '')})`}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

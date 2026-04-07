import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { featureWeights } from "@/utils/mlModel";

export const FeatureImportanceChart = () => {
  const data = Object.entries(featureWeights)
    .map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      importance: value,
    }))
    .sort((a, b) => b.importance - a.importance);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          ML Model Feature Importance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis type="number" stroke="#94a3b8" domain={[0, 1]} />
            <YAxis dataKey="name" type="category" stroke="#94a3b8" width={100} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
              formatter={(value: number) => value.toFixed(2)}
            />
            <Bar dataKey="importance" fill="#00d4ff" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

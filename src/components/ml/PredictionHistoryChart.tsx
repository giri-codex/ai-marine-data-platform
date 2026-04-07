import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { HistoryPoint } from "@/utils/mlModel";

interface PredictionHistoryChartProps {
  history: HistoryPoint[];
}

export const PredictionHistoryChart = ({ history }: PredictionHistoryChartProps) => {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Prediction History & Trends
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              dataKey="timestamp" 
              stroke="#94a3b8"
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              yAxisId="left"
              stroke="#00d4ff"
              label={{ value: 'Fish Count', angle: -90, position: 'insideLeft', fill: '#00d4ff' }}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              stroke="#10b981"
              label={{ value: 'Diversity', angle: 90, position: 'insideRight', fill: '#10b981' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Legend wrapperStyle={{ color: '#94a3b8' }} />
            <Line 
              yAxisId="left"
              type="monotone" 
              dataKey="fishCount" 
              stroke="#00d4ff" 
              strokeWidth={2}
              dot={{ fill: '#00d4ff', r: 4 }}
              name="Fish Count"
            />
            <Line 
              yAxisId="right"
              type="monotone" 
              dataKey="diversity" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', r: 4 }}
              name="Species Diversity"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

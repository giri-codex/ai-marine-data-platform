import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { type CoastalLocation } from "@/config/locations";

interface DepthProfileChartProps {
  location: CoastalLocation;
}

// Depth profiles vary by coastal geography
const regionDepthProfiles: Record<string, { depth: string; value: number }[]> = {
  mumbai: [
    { depth: "0-10m", value: 420 },
    { depth: "10-30m", value: 350 },
    { depth: "30-50m", value: 280 },
    { depth: "50-100m", value: 200 },
    { depth: "100-200m", value: 150 },
  ],
  goa: [
    { depth: "0-10m", value: 380 },
    { depth: "10-30m", value: 420 },
    { depth: "30-50m", value: 350 },
    { depth: "50-100m", value: 280 },
    { depth: "100-200m", value: 180 },
  ],
  kochi: [
    { depth: "0-10m", value: 450 },
    { depth: "10-30m", value: 380 },
    { depth: "30-50m", value: 300 },
    { depth: "50-100m", value: 220 },
    { depth: "100-200m", value: 160 },
  ],
  chennai: [
    { depth: "0-10m", value: 360 },
    { depth: "10-30m", value: 400 },
    { depth: "30-50m", value: 380 },
    { depth: "50-100m", value: 300 },
    { depth: "100-200m", value: 200 },
  ],
  vizag: [
    { depth: "0-10m", value: 340 },
    { depth: "10-30m", value: 380 },
    { depth: "30-50m", value: 420 },
    { depth: "50-100m", value: 350 },
    { depth: "100-200m", value: 250 },
  ],
  mangalore: [
    { depth: "0-10m", value: 480 },
    { depth: "10-30m", value: 400 },
    { depth: "30-50m", value: 320 },
    { depth: "50-100m", value: 240 },
    { depth: "100-200m", value: 170 },
  ],
};

export const DepthProfileChart = ({ location }: DepthProfileChartProps) => {
  const [depthData, setDepthData] = useState(regionDepthProfiles.mumbai);

  useEffect(() => {
    const data = regionDepthProfiles[location.id] || regionDepthProfiles.mumbai;
    setDepthData(data);
  }, [location.id]);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Depth Profile Analysis - {location.name}
        </CardTitle>
        <p className="text-xs text-muted-foreground">Fish abundance by depth zone</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={depthData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis type="number" stroke="#94a3b8" />
            <YAxis dataKey="depth" type="category" stroke="#94a3b8" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Bar dataKey="value" fill="#10b981" radius={[0, 8, 8, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

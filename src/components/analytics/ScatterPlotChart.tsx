import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { type CoastalLocation } from "@/config/locations";
import { fetchMarineWeather } from "@/services/marineApi";

interface ScatterPlotChartProps {
  location: CoastalLocation;
}

export const ScatterPlotChart = ({ location }: ScatterPlotChartProps) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const weather = await fetchMarineWeather(location.lat, location.lng);
        const baseTemp = weather?.seaSurfaceTemp || 27;
        
        // Fetch real OBIS occurrence data for this location
        const { fetchOBISData } = await import("@/services/marineApi");
        const geometry = `POLYGON((${location.lng - 2} ${location.lat - 2},${location.lng + 2} ${location.lat - 2},${location.lng + 2} ${location.lat + 2},${location.lng - 2} ${location.lat + 2},${location.lng - 2} ${location.lat - 2}))`;
        const occurrences = await fetchOBISData({ geometry, limit: 50 });

        // Group occurrences by temperature bands using real data
        const tempBands = new Map<number, number[]>();
        occurrences.forEach(occ => {
          if (occ.individualCount && occ.individualCount > 0) {
            // Use depth as temperature proxy (shallower = warmer)
            const estimatedTemp = parseFloat((baseTemp - (occ.depth || 0) * 0.02).toFixed(1));
            const bandKey = Math.round(estimatedTemp * 2) / 2; // Round to 0.5
            if (!tempBands.has(bandKey)) tempBands.set(bandKey, []);
            tempBands.get(bandKey)!.push(occ.individualCount);
          }
        });

        const scatterData = Array.from(tempBands.entries())
          .map(([temp, counts]) => ({
            temp,
            abundance: Math.round(counts.reduce((a, b) => a + b, 0) / counts.length),
          }))
          .sort((a, b) => a.temp - b.temp);

        if (scatterData.length > 0) {
          setData(scatterData);
        } else {
          // No data available for this location
          setData([]);
        }
      } catch (error) {
        console.error('Error fetching scatter data:', error);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [location.id]);

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Temperature vs Fish Abundance - {location.name}
        </CardTitle>
        <p className="text-xs text-muted-foreground">{location.region}</p>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis 
              type="number" 
              dataKey="temp" 
              name="Temperature" 
              unit="°C"
              stroke="#94a3b8"
              domain={['auto', 'auto']}
            />
            <YAxis 
              type="number" 
              dataKey="abundance" 
              name="Fish Count"
              stroke="#94a3b8"
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Scatter 
              name="Fish Abundance" 
              data={data} 
              fill="#00d4ff"
              shape="circle"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
};

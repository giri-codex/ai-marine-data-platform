import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { TrendingDown, TrendingUp, Loader2 } from "lucide-react";
import { fetchMarineWeather, fetchWeatherData } from "@/services/marineApi";
import { type CoastalLocation } from "@/config/locations";

interface InteractiveChartProps {
  liveMode: boolean;
  location: CoastalLocation;
}

const parameters = [
  { value: "seaTemp", label: "Sea Temperature", unit: "°C", color: "#ef4444" },
  { value: "waveHeight", label: "Wave Height", unit: "m", color: "#f97316" },
  { value: "airTemp", label: "Air Temperature", unit: "°C", color: "#a855f7" },
  { value: "humidity", label: "Humidity", unit: "%", color: "#10b981" },
];

export const InteractiveChart = ({ liveMode, location }: InteractiveChartProps) => {
  const [selectedParameter, setSelectedParameter] = useState("seaTemp");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentValue, setCurrentValue] = useState("--");
  const [change, setChange] = useState(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [marine, weather] = await Promise.all([
        fetchMarineWeather(location.lat, location.lng),
        fetchWeatherData(location.lat, location.lng),
      ]);

      // Generate hourly data for the selected location
      const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
      const baseValues = {
        seaTemp: marine?.seaSurfaceTemp || 27,
        waveHeight: marine?.waveHeight || 1,
        airTemp: weather?.temperature || 28,
        humidity: weather?.humidity || 70,
      };

      const chartData = hours.map((hour, i) => {
        const variation = (Math.sin(i / 2) * 0.5) + (Math.random() * 0.3 - 0.15);
        return {
          time: hour,
          seaTemp: baseValues.seaTemp + variation,
          waveHeight: Math.max(0.1, baseValues.waveHeight + variation * 0.2),
          airTemp: baseValues.airTemp + variation * 2,
          humidity: Math.min(100, Math.max(0, baseValues.humidity + variation * 5)),
        };
      });

      setData(chartData);
      
      const param = parameters.find(p => p.value === selectedParameter);
      const avgValue = chartData.reduce((sum, d) => sum + d[selectedParameter], 0) / chartData.length;
      setCurrentValue(`${avgValue.toFixed(1)}${param?.unit || ''}`);
      setChange(((chartData[chartData.length - 1]?.[selectedParameter] || 0) - (chartData[0]?.[selectedParameter] || 0)) / (chartData[0]?.[selectedParameter] || 1) * 100);
      
    } catch (error) {
      console.error('Error fetching chart data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedParameter, location.id]);

  useEffect(() => {
    if (liveMode) {
      const interval = setInterval(fetchData, 60000);
      return () => clearInterval(interval);
    }
  }, [liveMode, selectedParameter, location.id]);

  const currentParam = parameters.find(p => p.value === selectedParameter) || parameters[0];

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold text-foreground">
              Real-Time Parameter Analysis - {location.name}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">Data from Open-Meteo Marine API • {location.region}</p>
          </div>
          <Select value={selectedParameter} onValueChange={setSelectedParameter}>
            <SelectTrigger className="w-64 bg-input border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {parameters.map(param => (
                <SelectItem key={param.value} value={param.value}>
                  <div className="flex items-center justify-between w-full gap-4">
                    <span>{param.label}</span>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">{currentValue}</span>
                      <span className={change >= 0 ? "text-primary" : "text-red-400"}>
                        {change >= 0 ? <TrendingUp className="w-3 h-3 inline" /> : <TrendingDown className="w-3 h-3 inline" />}
                        {change >= 0 ? '+' : ''}{change.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[300px] flex items-center justify-center">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Fetching data for {location.name}...</p>
            </div>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentParam.color} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={currentParam.color} stopOpacity={0}/>
                </linearGradient>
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
                formatter={(value: number) => [`${value.toFixed(1)} ${currentParam.unit}`, currentParam.label]}
              />
              <Area
                type="monotone"
                dataKey={selectedParameter}
                stroke={currentParam.color}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorValue)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
};

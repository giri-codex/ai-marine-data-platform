import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Calendar, TrendingUp } from "lucide-react";
import { dataRunsApi } from "@/services/api";

export const DataRunsChart = () => {
  const [dataRuns, setDataRuns] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);

  useEffect(() => {
    fetchDataRuns();
    const interval = setInterval(fetchDataRuns, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchDataRuns = async () => {
    try {
      const res = await dataRunsApi.getAll();
      if (res.success) {
        setDataRuns(res.data);
        calculateWeeklyStats(res.data);
        calculateStatusBreakdown(res.data);
      }
    } catch (err) {
      console.error("Failed to fetch data runs:", err);
    }
  };

  const calculateWeeklyStats = (runs) => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    const weekData = days.map((day, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const dayRuns = runs.filter((run) => new Date(run.createdAt).toDateString() === date.toDateString());
      return { day, runs: dayRuns.length };
    });
    setWeeklyStats(weekData);
  };

  const calculateStatusBreakdown = (runs) => {
    const counts = {};
    runs.forEach((run) => { counts[run.status] = (counts[run.status] || 0) + 1; });
    setStatusBreakdown(Object.entries(counts).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1), value,
    })));
  };

  const COLORS = ["hsl(var(--primary))", "#22c55e", "#eab308", "#ef4444", "#8b5cf6", "#06b6d4"];
  const totalRuns = dataRuns.length;
  const completedRuns = dataRuns.filter((r) => r.status === "completed").length;
  const pendingRuns = dataRuns.filter((r) => r.status === "pending").length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card className="lg:col-span-2 bg-card/50 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Calendar className="w-5 h-5 text-primary" />
            Weekly Data Runs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weeklyStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
              <YAxis stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
              <Bar dataKey="runs" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <TrendingUp className="w-5 h-5 text-primary" />
            Status Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          {statusBreakdown.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">No data runs yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={statusBreakdown} cx="50%" cy="50%" innerRadius={40} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                  {statusBreakdown.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="grid grid-cols-3 gap-4 mt-4 text-center">
            <div>
              <p className="text-2xl font-bold text-foreground">{totalRuns}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-500">{completedRuns}</p>
              <p className="text-xs text-muted-foreground">Completed</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-500">{pendingRuns}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

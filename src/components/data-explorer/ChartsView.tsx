import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { ExplorerFilters } from "@/pages/DataExplorer";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Loader2, Inbox } from "lucide-react";
import { fetchOBISData } from "@/services/marineApi";

interface ChartsViewProps {
  filters: ExplorerFilters;
}

export const ChartsView = ({ filters }: ChartsViewProps) => {
  const [loading, setLoading] = useState(true);
  const [abundanceData, setAbundanceData] = useState<{ species: string; abundance: number }[]>([]);
  const [taxonomyData, setTaxonomyData] = useState<{ name: string; value: number; color: string }[]>([]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const geometry = filters.location === "arabian-sea"
          ? "POLYGON((60 5, 60 25, 78 25, 78 5, 60 5))"
          : filters.location === "bay-of-bengal"
          ? "POLYGON((78 5, 78 22, 95 22, 95 5, 78 5))"
          : "POLYGON((68 5, 68 25, 90 25, 90 5, 68 5))";

        const data = await fetchOBISData({ geometry, limit: 500 });

        // Aggregate species abundance
        const speciesCount: Record<string, number> = {};
        data.forEach((d) => {
          const name = d.scientificName || "Unknown";
          speciesCount[name] = (speciesCount[name] || 0) + (d.individualCount || 1);
        });

        const sorted = Object.entries(speciesCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([species, abundance]) => ({ species, abundance }));

        setAbundanceData(sorted);

        // Aggregate by basisOfRecord for pie chart
        const basisCount: Record<string, number> = {};
        data.forEach((d) => {
          const basis = d.basisOfRecord || "Unknown";
          basisCount[basis] = (basisCount[basis] || 0) + 1;
        });

        const colors = ["#00d4ff", "#9d4edd", "#00ff9d", "#ff8800", "#ff006e", "#f59e0b"];
        const pieData = Object.entries(basisCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }));

        setTaxonomyData(pieData);
      } catch (error) {
        console.error("Error loading chart data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [filters]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
        <span className="text-muted-foreground">Loading charts from OBIS...</span>
      </div>
    );
  }

  if (abundanceData.length === 0) {
    return (
      <div className="text-center py-16">
        <Inbox className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
        <p className="text-muted-foreground">No data available for charts.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Species Abundance Bar Chart */}
      <Card className="bg-background/50 border-border p-4">
        <h3 className="text-lg font-semibold text-foreground mb-1">Top Species by Occurrence Count</h3>
        <p className="text-xs text-muted-foreground mb-4">Real-time data from OBIS API</p>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={abundanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis
              dataKey="species"
              stroke="hsl(var(--muted-foreground))"
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
                color: "hsl(var(--foreground))",
              }}
            />
            <Bar dataKey="abundance" fill="#00d4ff" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Record Type Pie Chart */}
        <Card className="bg-background/50 border-border p-4">
          <h3 className="text-lg font-semibold text-foreground mb-1">Records by Type</h3>
          <p className="text-xs text-muted-foreground mb-4">Basis of Record breakdown</p>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={taxonomyData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {taxonomyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  color: "hsl(var(--foreground))",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Species Count Summary */}
        <Card className="bg-background/50 border-border p-4">
          <h3 className="text-lg font-semibold text-foreground mb-1">Species Summary</h3>
          <p className="text-xs text-muted-foreground mb-4">Top species occurrence counts</p>
          <div className="space-y-3">
            {abundanceData.slice(0, 6).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-sm text-foreground truncate max-w-48">{item.species}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-background rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary to-cyan-400 rounded-full"
                      style={{ width: `${(item.abundance / abundanceData[0].abundance) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-12 text-right">{item.abundance}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

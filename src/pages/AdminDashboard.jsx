import { useEffect, useState } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database, Wifi, Clock, History, FileText, Fish, Dna, Inbox, BarChart3 } from "lucide-react";
import { DATA_RUNS_CHANGED_EVENT, dataRunsApi, healthApi } from "@/services/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const AdminDashboard = () => {
  const [systemStatus, setSystemStatus] = useState({ database: "checking", api: "checking" });
  const [uptime, setUptime] = useState(0);
  const [dataRuns, setDataRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDataRuns();
    checkSystemHealth();

    const handleDataRunsChanged = () => {
      fetchDataRuns();
    };

    const interval = setInterval(fetchDataRuns, 10000);
    const uptimeInterval = setInterval(() => setUptime((prev) => prev + 1), 1000);
    const healthInterval = setInterval(checkSystemHealth, 30000);

    window.addEventListener(DATA_RUNS_CHANGED_EVENT, handleDataRunsChanged);

    return () => {
      clearInterval(interval);
      clearInterval(uptimeInterval);
      clearInterval(healthInterval);
      window.removeEventListener(DATA_RUNS_CHANGED_EVENT, handleDataRunsChanged);
    };
  }, []);

  const fetchDataRuns = async () => {
    try {
      const res = await dataRunsApi.getAll({ limit: 50 });
      if (res.success) setDataRuns(res.data);
    } catch (err) {
      console.error("Failed to fetch data runs:", err);
    }
    setLoading(false);
  };

  const checkSystemHealth = async () => {
    const dbOk = await healthApi.check();
    let apiOk = false;
    try {
      const res = await fetch("https://api.obis.org/v3/occurrence?size=1");
      apiOk = res.ok;
    } catch {}
    setSystemStatus({
      database: dbOk ? "connected" : "offline",
      api: apiOk ? "connected" : "offline",
    });
  };

  const formatUptime = (s) => {
    const h = Math.floor(s / 3600).toString().padStart(2, "0");
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const getStatusColor = (status) => {
    if (status === "connected") return "bg-green-500";
    if (status === "offline") return "bg-red-500";
    if (status === "checking") return "bg-yellow-500";
    return "bg-gray-500";
  };

  const backendOffline = systemStatus.database === "offline";

  const getStatusBadge = (status) => {
    const colors = {
      pending: "bg-yellow-500",
      processing: "bg-blue-500",
      completed: "bg-green-500",
      failed: "bg-red-500",
      approved: "bg-emerald-500",
      rejected: "bg-rose-500",
    };
    return <Badge className={`${colors[status] || "bg-gray-500"} text-white text-xs`}>{status}</Badge>;
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "ocean": return <Database className="w-4 h-4" />;
      case "fish": return <Fish className="w-4 h-4" />;
      case "edna": return <Dna className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "—";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getWeeklyStats = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const today = new Date();
    return days.map((day, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - i));
      const count = dataRuns.filter((r) => new Date(r.createdAt).toDateString() === date.toDateString()).length;
      return { day, runs: count };
    });
  };

  const getMonthlyStats = () => {
    const months = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const label = d.toLocaleString("default", { month: "short" });
      const count = dataRuns.filter((r) => {
        const rd = new Date(r.createdAt);
        return rd.getMonth() === d.getMonth() && rd.getFullYear() === d.getFullYear();
      }).length;
      months.push({ month: label, runs: count });
    }
    return months;
  };

  const totalRuns = dataRuns.length;
  const completedRuns = dataRuns.filter((r) => r.status === "completed").length;
  const failedRuns = dataRuns.filter((r) => r.status === "failed").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] relative overflow-hidden">
      <div className="flex min-h-screen relative z-10">
        <AdminSidebar />
        <div className="flex-1 flex flex-col">
          <AdminHeader />
          <main className="flex-1 p-6 space-y-6 overflow-auto">
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>

            {backendOffline && (
              <div className="flex items-center gap-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-300">
                <Wifi className="w-5 h-5 shrink-0" />
                <div>
                  <p className="font-semibold text-sm">Backend Server Offline</p>
                  <p className="text-xs text-yellow-300/80">
                    The Express/MongoDB backend at <code className="bg-yellow-500/20 px-1 rounded">{import.meta.env.VITE_API_URL || 'http://localhost:5000'}</code> is not reachable. 
                    Start your backend server or set <code className="bg-yellow-500/20 px-1 rounded">VITE_API_URL</code> to your deployed backend URL.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Database className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground">Database</span>
                    </div>
                    <Badge className={`${getStatusColor(systemStatus.database)} text-white text-xs`}>
                      {systemStatus.database}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <Wifi className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground">API</span>
                    </div>
                    <Badge className={`${getStatusColor(systemStatus.api)} text-white text-xs`}>
                      {systemStatus.api}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-foreground">Uptime</span>
                    </div>
                    <span className="font-mono text-primary text-sm">{formatUptime(uptime)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-3xl font-bold text-foreground">{totalRuns}</p>
                  <p className="text-xs text-muted-foreground mt-1">Total Uploads</p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-3xl font-bold text-green-500">{completedRuns}</p>
                  <p className="text-xs text-muted-foreground mt-1">Completed</p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
                <CardContent className="pt-4 pb-4 text-center">
                  <p className="text-3xl font-bold text-red-500">{failedRuns}</p>
                  <p className="text-xs text-muted-foreground mt-1">Failed</p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2 text-foreground">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    This Week
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={getWeeklyStats()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
                      <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} allowDecimals={false} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Bar dataKey="runs" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2 text-foreground">
                    <BarChart3 className="w-4 h-4 text-primary" />
                    Last 6 Months
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={getMonthlyStats()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} />
                      <YAxis stroke="hsl(var(--muted-foreground))" tick={{ fontSize: 12 }} allowDecimals={false} />
                      <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px" }} />
                      <Bar dataKey="runs" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2 text-foreground">
                  <History className="w-4 h-4 text-primary" />
                  Upload History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-muted-foreground text-center py-8">Loading...</p>
                ) : dataRuns.length === 0 ? (
                  <div className="text-center py-12">
                    <Inbox className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No uploads yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Upload data files and they'll appear here</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Type</th>
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Name</th>
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Status</th>
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Records</th>
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Size</th>
                          <th className="text-left py-2 px-2 text-muted-foreground font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dataRuns.map((run) => (
                          <tr key={run._id} className="border-b border-border/50 hover:bg-secondary/20">
                            <td className="py-2 px-2">
                              <div className="flex items-center gap-1.5 text-primary">
                                {getTypeIcon(run.type)}
                                <span className="text-foreground uppercase text-xs">{run.type}</span>
                              </div>
                            </td>
                            <td className="py-2 px-2 text-foreground max-w-48 truncate">{run.name}</td>
                            <td className="py-2 px-2">{getStatusBadge(run.status)}</td>
                            <td className="py-2 px-2 text-foreground">{(run.recordsProcessed || 0).toLocaleString()}</td>
                            <td className="py-2 px-2 text-muted-foreground">{formatFileSize(run.fileSize)}</td>
                            <td className="py-2 px-2 text-muted-foreground">
                              {new Date(run.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

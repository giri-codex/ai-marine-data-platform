import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Server, Database, Wifi, Clock, Inbox } from "lucide-react";
import { systemLogsApi, healthApi } from "@/services/api";

export const SystemMonitor = () => {
  const [logs, setLogs] = useState([]);
  const [systemStatus, setSystemStatus] = useState({
    database: "checking",
    api: "checking",
  });
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    fetchLogs();
    checkSystemHealth();

    const logsInterval = setInterval(fetchLogs, 10000);
    const uptimeInterval = setInterval(() => setUptime((prev) => prev + 1), 1000);
    const healthInterval = setInterval(checkSystemHealth, 30000);

    return () => {
      clearInterval(logsInterval);
      clearInterval(uptimeInterval);
      clearInterval(healthInterval);
    };
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await systemLogsApi.getAll(15);
      if (res.success) setLogs(res.data);
    } catch (err) {
      console.error("Failed to fetch logs:", err);
    }
  };

  const checkSystemHealth = async () => {
    const dbOk = await healthApi.check();
    setSystemStatus({
      database: dbOk ? "operational" : "degraded",
      api: "operational",
    });
  };

  const formatUptime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const getStatusColor = (status) => {
    if (status === "operational") return "bg-green-500";
    if (status === "degraded") return "bg-yellow-500";
    if (status === "checking") return "bg-blue-500";
    return "bg-red-500";
  };

  const getSeverityColor = (severity) => {
    if (severity === "error") return "text-red-500";
    if (severity === "warning") return "text-yellow-500";
    return "text-primary";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Activity className="w-5 h-5 text-primary" />
            System Status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground">Database</span>
            </div>
            <Badge className={`${getStatusColor(systemStatus.database)} text-white`}>
              {systemStatus.database}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wifi className="w-4 h-4 text-muted-foreground" />
              <span className="text-foreground">API Services</span>
            </div>
            <Badge className={`${getStatusColor(systemStatus.api)} text-white`}>
              {systemStatus.api}
            </Badge>
          </div>
          <div className="pt-4 border-t border-border">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="text-foreground">Session Uptime</span>
              </div>
              <span className="font-mono text-primary">{formatUptime(uptime)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Server className="w-5 h-5 text-primary" />
            Recent System Logs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="text-center py-6">
                <Inbox className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                <p className="text-muted-foreground text-sm">No logs recorded yet</p>
                <p className="text-xs text-muted-foreground mt-1">Logs appear here as events occur</p>
              </div>
            ) : (
              logs.map((log) => (
                <div key={log._id} className="flex items-start gap-2 p-2 rounded bg-secondary/30 text-sm">
                  <span className={`font-medium ${getSeverityColor(log.severity)}`}>
                    [{(log.severity || "info").toUpperCase()}]
                  </span>
                  <span className="text-muted-foreground">{log.component}:</span>
                  <span className="text-foreground flex-1">{log.message}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, FileText, Database, Dna, Fish, Inbox } from "lucide-react";
import { dataRunsApi } from "@/services/api";

export const DataRunHistory = () => {
  const [dataRuns, setDataRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDataRuns();
    const interval = setInterval(fetchDataRuns, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchDataRuns = async () => {
    try {
      const res = await dataRunsApi.getAll({ limit: 30 });
      if (res.success) setDataRuns(res.data);
    } catch (err) {
      console.error("Failed to fetch data runs:", err);
    }
    setLoading(false);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "ocean": return <Database className="w-4 h-4" />;
      case "fish": return <Fish className="w-4 h-4" />;
      case "edna": return <Dna className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: "bg-yellow-500",
      processing: "bg-blue-500",
      completed: "bg-green-500",
      failed: "bg-red-500",
      approved: "bg-emerald-500",
      rejected: "bg-rose-500",
    };
    return (
      <Badge className={`${colors[status] || "bg-gray-500"} text-white text-xs`}>
        {status}
      </Badge>
    );
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return "—";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <History className="w-5 h-5 text-primary" />
          Data Run History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-muted-foreground text-center py-8">Loading...</p>
        ) : dataRuns.length === 0 ? (
          <div className="text-center py-12">
            <Inbox className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No data runs recorded yet</p>
            <p className="text-xs text-muted-foreground mt-1">Runs will appear here as data is processed</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Type</th>
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Name</th>
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Status</th>
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Records</th>
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Size</th>
                  <th className="text-left py-3 px-2 text-muted-foreground font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {dataRuns.map((run) => (
                  <tr key={run._id} className="border-b border-border/50 hover:bg-secondary/20">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2 text-primary">
                        {getTypeIcon(run.type)}
                        <span className="text-foreground uppercase text-xs">{run.type}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-foreground max-w-48 truncate">{run.name}</td>
                    <td className="py-3 px-2">{getStatusBadge(run.status)}</td>
                    <td className="py-3 px-2 text-foreground">
                      {(run.recordsProcessed || 0).toLocaleString()}
                      {run.errorsCount > 0 && (
                        <span className="text-red-500 text-xs ml-1">({run.errorsCount} errors)</span>
                      )}
                    </td>
                    <td className="py-3 px-2 text-muted-foreground">{formatFileSize(run.fileSize)}</td>
                    <td className="py-3 px-2 text-muted-foreground text-sm">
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
  );
};

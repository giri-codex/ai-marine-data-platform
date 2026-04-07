import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, FileCheck, Inbox } from "lucide-react";
import { dataRunsApi, dataApprovalsApi, systemLogsApi } from "@/services/api";
import { toast } from "sonner";

export const DataApprovals = () => {
  const [approvals, setApprovals] = useState([]);
  const [pendingRuns, setPendingRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApprovals();
    fetchPendingRuns();
    const interval = setInterval(() => {
      fetchApprovals();
      fetchPendingRuns();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchApprovals = async () => {
    try {
      const res = await dataApprovalsApi.getAll(10);
      if (res.success) setApprovals(res.data);
    } catch (err) {
      console.error("Failed to fetch approvals:", err);
    }
    setLoading(false);
  };

  const fetchPendingRuns = async () => {
    try {
      const res = await dataRunsApi.getAll({ status: "pending" });
      if (res.success) setPendingRuns(res.data);
    } catch (err) {
      console.error("Failed to fetch pending runs:", err);
    }
  };

  const handleApprove = async (runId) => {
    try {
      await dataRunsApi.update(runId, { status: "approved" });
      await systemLogsApi.create({
        eventType: "data_approved",
        severity: "info",
        message: `Data run ${runId} approved`,
        component: "admin",
      });
      toast.success("Data run approved");
      fetchPendingRuns();
    } catch (err) {
      toast.error("Failed to approve");
    }
  };

  const handleReject = async (runId) => {
    try {
      await dataRunsApi.update(runId, { status: "rejected" });
      await systemLogsApi.create({
        eventType: "data_rejected",
        severity: "warning",
        message: `Data run ${runId} rejected`,
        component: "admin",
      });
      toast.info("Data run rejected");
      fetchPendingRuns();
    } catch (err) {
      toast.error("Failed to reject");
    }
  };

  const getStatusBadge = (status) => {
    const map = {
      approved: "bg-green-500",
      rejected: "bg-red-500",
      pending: "bg-yellow-500",
    };
    return <Badge className={`${map[status] || "bg-gray-500"} text-white`}>{status}</Badge>;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <Clock className="w-5 h-5 text-yellow-500" />
            Pending Approvals ({pendingRuns.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingRuns.length === 0 ? (
            <div className="text-center py-8">
              <Inbox className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground text-sm">No pending approvals</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRuns.map((run) => (
                <div key={run._id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{run.name}</p>
                    <p className="text-sm text-muted-foreground">{run.type} • {run.recordsProcessed || 0} records</p>
                    <p className="text-xs text-muted-foreground">{new Date(run.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="text-green-500 border-green-500 hover:bg-green-500/10" onClick={() => handleApprove(run._id)}>
                      <CheckCircle className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-500 border-red-500 hover:bg-red-500/10" onClick={() => handleReject(run._id)}>
                      <XCircle className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card/50 backdrop-blur-sm border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-foreground">
            <FileCheck className="w-5 h-5 text-primary" />
            Approval History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {approvals.length === 0 ? (
            <div className="text-center py-8">
              <Inbox className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-muted-foreground text-sm">No approval history yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {approvals.map((approval) => (
                <div key={approval._id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                  <div>
                    <p className="font-medium text-foreground text-sm">Run: {approval.dataRunId?.toString().slice(0, 8)}...</p>
                    <p className="text-xs text-muted-foreground">{new Date(approval.requestedAt).toLocaleString()}</p>
                  </div>
                  {getStatusBadge(approval.status)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

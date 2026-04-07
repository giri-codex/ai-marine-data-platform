import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Map, Sparkles, FileText, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export const QuickActions = () => {
  const navigate = useNavigate();

  const handleViewMap = () => {
    navigate("/marine-map");
  };

  const handleAIClassifier = () => {
    navigate("/enhanced-upload");
    toast.success("Opening AI Species Classifier");
  };

  const handleGenerateReport = () => {
    toast.success("Generating analytics report...");
    // Create and download a sample report
    const reportData = {
      generatedAt: new Date().toISOString(),
      summary: "Marine Analytics Report",
      metrics: {
        totalSpecies: 156,
        avgTemperature: "26.5°C",
        biodiversityIndex: 7.8,
        waterQuality: "Excellent"
      }
    };
    
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `marine-analytics-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded successfully!");
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h3 className="text-xl font-bold text-foreground">Quick Actions</h3>
          <div className="flex gap-3 flex-wrap">
            <Button 
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={handleViewMap}
            >
              <Map className="w-4 h-4 mr-2" />
              View Map
            </Button>
            <Button variant="secondary" onClick={handleAIClassifier}>
              <Sparkles className="w-4 h-4 mr-2" />
              AI Classifier
            </Button>
            <Button variant="secondary" onClick={handleGenerateReport}>
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

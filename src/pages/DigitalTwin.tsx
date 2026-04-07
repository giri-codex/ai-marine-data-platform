import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { TwinMetrics } from "@/components/digital-twin/TwinMetrics";
import { AIInsights } from "@/components/digital-twin/AIInsights";
import { EnvironmentalControls } from "@/components/digital-twin/EnvironmentalControls";
import { PopulationChart } from "@/components/digital-twin/PopulationChart";
import { SpeciesCards } from "@/components/digital-twin/SpeciesCards";
import { Button } from "@/components/ui/button";
import { Brain, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { calculateEcosystemState, EcosystemState, EnvironmentalParams, initialParams } from "@/utils/ecosystemSimulation";

const DigitalTwin = () => {
  const [params, setParams] = useState<EnvironmentalParams>(initialParams);
  const [isSimulating, setIsSimulating] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [timeSteps, setTimeSteps] = useState(0);
  const [ecosystemState, setEcosystemState] = useState<EcosystemState>(() => 
    calculateEcosystemState(initialParams, 0)
  );
  const [history, setHistory] = useState<EcosystemState[]>([ecosystemState]);

  useEffect(() => {
    if (isSimulating) {
      const interval = setInterval(() => {
        setTimeSteps(prev => {
          const newStep = prev + 1;
          const newState = calculateEcosystemState(params, newStep);
          setEcosystemState(newState);
          setHistory(prev => [...prev.slice(-49), newState]);
          return newStep;
        });
      }, 1000 / speed);
      return () => clearInterval(interval);
    }
  }, [isSimulating, speed, params]);

  useEffect(() => {
    if (!isSimulating) {
      const newState = calculateEcosystemState(params, timeSteps);
      setEcosystemState(newState);
      setHistory(prev => [...prev.slice(-49), newState]);
    }
  }, [params]);

  const handleReset = () => {
    setIsSimulating(false);
    setTimeSteps(0);
    setParams(initialParams);
    const resetState = calculateEcosystemState(initialParams, 0);
    setEcosystemState(resetState);
    setHistory([resetState]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="twin-waves" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M0 50 Q 25 40, 50 50 T 100 50" stroke="white" fill="none" strokeWidth="1" />
              <path d="M0 70 Q 25 60, 50 70 T 100 70" stroke="white" fill="none" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#twin-waves)" />
        </svg>
      </div>

      <div className="flex min-h-screen relative z-10">
        <AdminSidebar />

        <div className="flex-1 flex flex-col">
          <AdminHeader />

          <main className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* Page Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Brain className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-purple-400 to-purple-600 bg-clip-text text-transparent">
                      Digital Twin Marine Ecosystem
                    </h1>
                    <Badge className="bg-purple-500 text-white">AI-Powered</Badge>
                  </div>
                  <p className="text-muted-foreground text-lg">
                    Real-time ecosystem simulation & predictive modeling
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-sm border border-border rounded-full">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-sm text-foreground">AI Model Active</span>
                </div>
                <Button
                  onClick={() => setIsSimulating(!isSimulating)}
                  className={isSimulating ? "bg-orange-500 hover:bg-orange-600" : "bg-blue-500 hover:bg-blue-600"}
                >
                  <Play className="w-4 h-4 mr-2" />
                  {isSimulating ? "Pause Simulation" : "Start Simulation"}
                </Button>
                <Button onClick={handleReset} variant="secondary">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </div>
            </div>

            {/* Metrics Bar */}
            <TwinMetrics 
              timeSteps={timeSteps}
              ecosystemHealth={ecosystemState.ecosystemHealth}
              biodiversityIndex={ecosystemState.biodiversityIndex}
              totalFish={ecosystemState.totalFish}
              temperature={params.temperature}
              oxygen={params.oxygen}
            />

            {/* AI Insights */}
            <AIInsights ecosystemState={ecosystemState} />

            {/* Two Column Layout */}
            <div className="grid lg:grid-cols-[400px_1fr] gap-6">
              <EnvironmentalControls
                params={params}
                onParamsChange={setParams}
                isSimulating={isSimulating}
                speed={speed}
                onSpeedChange={setSpeed}
              />
              <PopulationChart history={history} />
            </div>

            {/* Species Cards */}
            <SpeciesCards species={ecosystemState.species} />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DigitalTwin;

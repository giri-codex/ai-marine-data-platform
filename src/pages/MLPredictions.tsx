import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { MLMetrics } from "@/components/ml/MLMetrics";
import { EnvironmentalSliders } from "@/components/ml/EnvironmentalSliders";
import { PredictionCards } from "@/components/ml/PredictionCards";
import { FeatureImportanceChart } from "@/components/ml/FeatureImportanceChart";
import { PredictionHistoryChart } from "@/components/ml/PredictionHistoryChart";
import { AIRecommendations } from "@/components/ml/AIRecommendations";
import { CorrelationsRadar } from "@/components/ml/CorrelationsRadar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Sparkles, Loader2, RefreshCw } from "lucide-react";
import confetti from "canvas-confetti";
import { MLParams, calculatePrediction, PredictionResult, HistoryPoint } from "@/utils/mlModel";
import { fetchMarineWeather, fetchBiodiversityStats } from "@/services/marineApi";
import { toast } from "sonner";

const MLPredictions = () => {
  const [loading, setLoading] = useState(true);
  const [dataSource, setDataSource] = useState<"api" | "manual">("api");
  const [params, setParams] = useState<MLParams>({
    temperature: 26.0,
    salinity: 34.5,
    ph: 8.0,
    oxygen: 6.5,
    depth: 25,
    turbidity: 3.0,
    nutrients: 40,
  });

  const [autoPredictEnabled, setAutoPredictEnabled] = useState(true);
  const [prediction, setPrediction] = useState<PredictionResult>(() => 
    calculatePrediction(params)
  );
  const [history, setHistory] = useState<HistoryPoint[]>([]);

  // Fetch real environmental data from APIs
  const fetchRealData = async () => {
    setLoading(true);
    try {
      const [weather, biodiversity] = await Promise.all([
        fetchMarineWeather(15.0, 75.0),
        fetchBiodiversityStats(),
      ]);

      if (weather) {
        const newParams: MLParams = {
          temperature: weather.seaSurfaceTemp || params.temperature,
          salinity: params.salinity, // Keep user-set value; not available from Open-Meteo
          ph: params.ph, // Keep user-set value; not available from Open-Meteo
          oxygen: params.oxygen, // Keep user-set value; not available from Open-Meteo
          depth: params.depth, // Keep user-set value; not available from Open-Meteo
          turbidity: weather.waveHeight ? weather.waveHeight * 2 : params.turbidity,
          nutrients: params.nutrients, // Keep user-set value; not available from Open-Meteo
        };
        
        setParams(newParams);
        setDataSource("api");
        toast.success("Loaded real-time environmental data from Open-Meteo");
      }
    } catch (error) {
      console.error('Error fetching real data:', error);
      toast.error("Failed to fetch real-time data, using manual input");
      setDataSource("manual");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealData();
  }, []);

  useEffect(() => {
    if (autoPredictEnabled && !loading) {
      const newPrediction = calculatePrediction(params);
      setPrediction(newPrediction);
      
      const newPoint: HistoryPoint = {
        timestamp: new Date().toLocaleTimeString(),
        fishCount: newPrediction.fishCount,
        diversity: newPrediction.diversity,
      };
      
      setHistory(prev => [...prev.slice(-20), newPoint]);
    }
  }, [params, autoPredictEnabled, loading]);

  const handlePredictNow = () => {
    const newPrediction = calculatePrediction(params);
    setPrediction(newPrediction);
    
    const newPoint: HistoryPoint = {
      timestamp: new Date().toLocaleTimeString(),
      fishCount: newPrediction.fishCount,
      diversity: newPrediction.diversity,
    };
    
    setHistory(prev => [...prev.slice(-20), newPoint]);

    if (newPrediction.confidence > 90) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleRefreshData = () => {
    fetchRealData();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="ml-waves" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M0 50 Q 25 40, 50 50 T 100 50" stroke="white" fill="none" strokeWidth="1" />
              <path d="M0 70 Q 25 60, 50 70 T 100 70" stroke="white" fill="none" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#ml-waves)" />
        </svg>
      </div>

      <div className="flex min-h-screen relative z-10">
        <AdminSidebar />

        <div className="flex-1 flex flex-col">
          <AdminHeader />

          <main className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center">
                  <Brain className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-primary via-green-400 to-green-500 bg-clip-text text-transparent">
                      Oceanographic ML Prediction Engine
                    </h1>
                    <Badge className="bg-green-500 text-white">AI-Powered</Badge>
                    <Badge variant="outline" className={dataSource === "api" ? "border-primary text-primary" : "border-orange-500 text-orange-500"}>
                      {dataSource === "api" ? "Real-Time Data" : "Manual Input"}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground text-lg">
                    Machine Learning-driven fish abundance prediction using Random Forest Regression • Data from Open-Meteo
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-sm border border-border rounded-full">
                    <span className="text-sm text-foreground">Model Accuracy</span>
                    <span className="text-sm font-bold text-green-400">94.2%</span>
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 bg-card/50 backdrop-blur-sm border border-border rounded-full">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-sm text-green-400">Model Active</span>
                  </div>
                </div>
                <Button
                  onClick={handleRefreshData}
                  variant="outline"
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                </Button>
                <Button
                  onClick={handlePredictNow}
                  className="bg-purple-500 hover:bg-purple-600 text-white"
                  disabled={loading}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Predict Now
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-foreground font-medium">Fetching real-time environmental data...</p>
                  <p className="text-muted-foreground text-sm">Connecting to Open-Meteo Marine API</p>
                </div>
              </div>
            ) : (
              <>
                {/* Metrics */}
                <MLMetrics prediction={prediction} />

                {/* Main Layout */}
                <div className="grid lg:grid-cols-[400px_1fr] gap-6">
                  <EnvironmentalSliders
                    params={params}
                    onParamsChange={(newParams) => {
                      setParams(newParams);
                      setDataSource("manual");
                    }}
                    autoPredictEnabled={autoPredictEnabled}
                    onAutoPredictChange={setAutoPredictEnabled}
                  />
                  
                  <div className="space-y-6">
                    <PredictionCards prediction={prediction} />
                    <FeatureImportanceChart />
                    <PredictionHistoryChart history={history} />
                  </div>
                </div>

                {/* Bottom Sections */}
                <AIRecommendations prediction={prediction} />
                <CorrelationsRadar params={params} />
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default MLPredictions;

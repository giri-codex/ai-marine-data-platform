import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AnalyticsMetrics } from "@/components/analytics/AnalyticsMetrics";
import { InteractiveChart } from "@/components/analytics/InteractiveChart";
import { ScatterPlotChart } from "@/components/analytics/ScatterPlotChart";
import { SpeciesPieChart } from "@/components/analytics/SpeciesPieChart";
import { DepthProfileChart } from "@/components/analytics/DepthProfileChart";
import { HealthRadarChart } from "@/components/analytics/HealthRadarChart";
import { QuickActions } from "@/components/analytics/QuickActions";
import { CitySearch } from "@/components/analytics/CitySearch";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Download, Radio, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { COASTAL_LOCATIONS, type CoastalLocation } from "@/config/locations";

const Analytics = () => {
  const [liveMode, setLiveMode] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [selectedLocation, setSelectedLocation] = useState<CoastalLocation>(COASTAL_LOCATIONS[0]);

  useEffect(() => {
    if (liveMode) {
      const interval = setInterval(() => {
        setLastUpdated(new Date());
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [liveMode]);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  const handleLocationChange = (locationId: string) => {
    const location = COASTAL_LOCATIONS.find(loc => loc.id === locationId);
    if (location) {
      setSelectedLocation(location);
      setLastUpdated(new Date());
    }
  };

  const handleCitySelect = (location: CoastalLocation) => {
    setSelectedLocation(location);
    setLastUpdated(new Date());
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] to-[#0f2b4a] relative overflow-hidden">
      {/* Animated wave patterns background */}
      <div className="absolute inset-0 opacity-5">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="analytics-waves" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M0 50 Q 25 40, 50 50 T 100 50" stroke="white" fill="none" strokeWidth="1" />
              <path d="M0 70 Q 25 60, 50 70 T 100 70" stroke="white" fill="none" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#analytics-waves)" />
        </svg>
      </div>

      <div className="flex min-h-screen relative z-10">
        <AdminSidebar />

        <div className="flex-1 flex flex-col">
          <AdminHeader />

          {/* Live Mode Banner */}
          {liveMode && (
            <div className="bg-green-500/20 border-b border-green-500 px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Radio className="w-4 h-4 text-green-500 animate-pulse" />
                  <span className="text-green-500 font-semibold">Live Mode ON</span>
                </div>
                <span className="text-green-400">Live Data Stream Active for {selectedLocation.name}</span>
              </div>
              <span className="text-green-400 text-sm">
                Last updated: {formatTime(lastUpdated)}
              </span>
            </div>
          )}

          <main className="flex-1 p-6 space-y-6 overflow-y-auto">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h1 className="text-5xl font-bold text-primary mb-2" style={{ textShadow: '0 0 20px rgba(0, 212, 255, 0.5)' }}>
                  Dynamic Analytics
                </h1>
                <p className="text-muted-foreground text-lg">
                  Real-time marine data visualization and analysis
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                {/* Global City Search */}
                <div className="min-w-[280px] flex-1">
                  <CitySearch onSelect={handleCitySelect} />
                </div>

                {/* Location Selector */}
                <div className="flex items-center gap-2 bg-card/50 backdrop-blur-sm border border-border rounded-lg px-3 py-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <Select value={selectedLocation.id} onValueChange={handleLocationChange}>
                    <SelectTrigger className="w-[180px] border-0 bg-transparent focus:ring-0">
                      <SelectValue placeholder="Select Location" />
                    </SelectTrigger>
                    <SelectContent>
                      {COASTAL_LOCATIONS.map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          <div className="flex flex-col">
                            <span>{location.name}</span>
                            <span className="text-xs text-muted-foreground">{location.region}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-3 bg-card/50 backdrop-blur-sm border border-border rounded-full px-4 py-2">
                  <Label htmlFor="live-mode" className="text-sm font-medium cursor-pointer">
                    {liveMode ? "Disable" : "Enable"} Live Mode
                  </Label>
                  <Switch
                    id="live-mode"
                    checked={liveMode}
                    onCheckedChange={setLiveMode}
                  />
                </div>
                <Button 
                  variant="secondary" 
                  size="icon"
                  onClick={() => {
                    const reportData = {
                      generatedAt: new Date().toISOString(),
                      location: selectedLocation,
                      summary: `Marine Analytics Report for ${selectedLocation.name}`,
                      liveMode,
                      lastUpdated: lastUpdated.toISOString(),
                    };
                    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `analytics-report-${selectedLocation.id}-${Date.now()}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  <Download className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Location Info Card */}
            <div className="bg-card/30 backdrop-blur-sm border border-border rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground">{selectedLocation.name}, {selectedLocation.region}</h2>
                  <p className="text-sm text-muted-foreground">{selectedLocation.description}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Coordinates</p>
                <p className="text-primary font-mono">{selectedLocation.lat.toFixed(3)}°N, {selectedLocation.lng.toFixed(3)}°E</p>
              </div>
            </div>

            {/* Metrics Cards */}
            <AnalyticsMetrics liveMode={liveMode} location={selectedLocation} />

            {/* Interactive Parameter Analysis */}
            <div className="space-y-4">
              <InteractiveChart liveMode={liveMode} location={selectedLocation} />
            </div>

            {/* Two Column Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              <ScatterPlotChart location={selectedLocation} />
              <SpeciesPieChart location={selectedLocation} />
            </div>

            {/* Bottom Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              <DepthProfileChart location={selectedLocation} />
              <HealthRadarChart />
            </div>

            {/* Quick Actions */}
            <QuickActions />
          </main>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

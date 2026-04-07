import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Globe, Fish, Activity, Waves, Ship, Loader2 } from "lucide-react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { fetchMarineStations, fetchMarineWeather, MarineStation } from "@/services/marineApi";
import { toast } from "sonner";

// Fix Leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const MarineMap = () => {
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [activeVessels, setActiveVessels] = useState(0);
  const [dataStreams, setDataStreams] = useState(0);
  const [activeTab, setActiveTab] = useState("ocean");
  const [mapStyle, setMapStyle] = useState("ocean");
  const [loading, setLoading] = useState(true);
  const [stations, setStations] = useState<MarineStation[]>([]);
  const [weather, setWeather] = useState<any>(null);
  
  // Layer toggles
  const [layers, setLayers] = useState({
    temperatureZones: true,
    oceanCurrents: false,
    protectedAreas: false,
    shippingRoutes: false,
    depthContours: false,
  });

  // Filters
  const [targetSpecies, setTargetSpecies] = useState("all");
  const [seasonalPattern, setSeasonalPattern] = useState("all");
  const [populationThreshold, setPopulationThreshold] = useState("all");

  // Fetch real data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [stationsData, weatherData] = await Promise.all([
          fetchMarineStations(50),
          fetchMarineWeather(15.0, 75.0),
        ]);
        
        setStations(stationsData);
        setWeather(weatherData);
        setDataStreams(stationsData.length > 0 ? 3 : 0);
        setActiveVessels(stationsData.length);
        
        if (stationsData.length > 0) {
          toast.success(`Loaded ${stationsData.length} real-time marine observations from OBIS`);
        } else {
          toast.info("No observations found - API may be rate limited");
        }
      } catch (error) {
        console.error('Error loading marine data:', error);
        toast.error("Failed to load marine data from APIs");
      } finally {
        setLoading(false);
        setLastUpdate(new Date());
      }
    };

    loadData();
  }, []);

  // Live update - refresh data periodically
  useEffect(() => {
    if (!liveEnabled) return;

    const interval = setInterval(async () => {
      try {
        const weatherData = await fetchMarineWeather(15.0, 75.0);
        setWeather(weatherData);
        setLastUpdate(new Date());
      } catch (error) {
        console.error('Live update error:', error);
      }
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [liveEnabled]);

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const getMarkerColor = (abundance: number) => {
    if (abundance >= 1000) return "#00ff9d";
    if (abundance >= 500) return "#00d4ff";
    if (abundance >= 200) return "#ff8800";
    return "#ff4444";
  };

  const getTileLayer = () => {
    const layerUrls = {
      ocean: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      satellite: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      nautical: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    };
    return layerUrls[mapStyle as keyof typeof layerUrls];
  };

  // Filter stations based on user selection
  const filteredStations = stations.filter(station => {
    if (populationThreshold === "excellent" && station.abundance < 1000) return false;
    if (populationThreshold === "good" && (station.abundance < 500 || station.abundance >= 1000)) return false;
    if (populationThreshold === "moderate" && (station.abundance < 200 || station.abundance >= 500)) return false;
    if (populationThreshold === "low" && station.abundance >= 200) return false;
    return true;
  });

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#0b1a2e] via-[#0d1f38] to-[#0f2b4a]">
      <AdminSidebar />

      <main className="flex-1 overflow-auto">
        {/* Header Banner */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="m-4 p-6 bg-card/80 backdrop-blur-xl border border-border rounded-xl"
        >
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-green-500 flex items-center justify-center">
                <Globe className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-green-500 bg-clip-text text-transparent">
                  AQUILA Marine Intelligence
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  Real-time Marine Ecosystem Monitoring • Data from OBIS & Open-Meteo
                </p>
                <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Ship className="w-3 h-3" />
                    {activeVessels} Observations
                  </span>
                  <span className="flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    {dataStreams} Live Data Streams
                  </span>
                  <span className="flex items-center gap-1">
                    <Waves className="w-3 h-3" />
                    Last Update: {lastUpdate.toLocaleTimeString()}
                  </span>
                  {weather && (
                    <span className="text-primary font-medium">
                      Sea Temp: {weather.seaSurfaceTemp}°C
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {loading && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
              <span className="text-sm text-foreground">Enable Live</span>
              <Switch
                checked={liveEnabled}
                onCheckedChange={setLiveEnabled}
                className="data-[state=checked]:bg-green-500"
              />
            </div>
          </div>
        </motion.div>

        {/* Main Content - Two Columns */}
        <div className="flex flex-col lg:flex-row gap-4 m-4">
          {/* Left Mission Control Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full lg:w-80 bg-card/80 backdrop-blur-xl border border-border rounded-xl p-6 space-y-6"
          >
            {/* Map Visualization Tabs */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Map Visualization</h3>
              <div className="flex flex-col gap-2">
                {[
                  { id: "ocean", label: "Ocean View" },
                  { id: "satellite", label: "Satellite" },
                  { id: "nautical", label: "Nautical" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setMapStyle(tab.id);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeTab === tab.id
                        ? "bg-primary text-white"
                        : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="space-y-4">
              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Target Species</label>
                <Select value={targetSpecies} onValueChange={setTargetSpecies}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="All Species" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Species</SelectItem>
                    <SelectItem value="fish">Fish</SelectItem>
                    <SelectItem value="mollusks">Mollusks</SelectItem>
                    <SelectItem value="plankton">Plankton</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Seasonal Pattern</label>
                <Select value={seasonalPattern} onValueChange={setSeasonalPattern}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="All Seasons" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Seasons</SelectItem>
                    <SelectItem value="monsoon">Post-monsoon</SelectItem>
                    <SelectItem value="winter">Winter</SelectItem>
                    <SelectItem value="summer">Summer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs text-muted-foreground mb-2 block">Population Threshold</label>
                <Select value={populationThreshold} onValueChange={setPopulationThreshold}>
                  <SelectTrigger className="bg-secondary/50">
                    <SelectValue placeholder="All Populations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Populations</SelectItem>
                    <SelectItem value="excellent">Excellent (1000+)</SelectItem>
                    <SelectItem value="good">Good (500-999)</SelectItem>
                    <SelectItem value="moderate">Moderate (200-499)</SelectItem>
                    <SelectItem value="low">Low (&lt;200)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Data Layer Controls */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-3">Data Layer Controls</h3>
              <div className="space-y-3">
                {[
                  { key: "temperatureZones", label: "Temperature Zones" },
                  { key: "oceanCurrents", label: "Ocean Currents" },
                  { key: "protectedAreas", label: "Protected Areas" },
                  { key: "shippingRoutes", label: "Shipping Routes" },
                  { key: "depthContours", label: "Depth Contours" },
                ].map((layer) => (
                  <div key={layer.key} className="flex items-center justify-between">
                    <span className="text-sm text-foreground">{layer.label}</span>
                    <Switch
                      checked={layers[layer.key as keyof typeof layers]}
                      onCheckedChange={() => toggleLayer(layer.key as keyof typeof layers)}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Population Legend */}
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-semibold text-foreground mb-3">Population Legend</h3>
              <div className="space-y-2">
                {[
                  { color: "#00ff9d", label: "Excellent", range: "(1000+)" },
                  { color: "#00d4ff", label: "Good", range: "(500-999)" },
                  { color: "#ff8800", label: "Moderate", range: "(200-499)" },
                  { color: "#ff4444", label: "Low", range: "(<200)" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-foreground">
                      {item.label} <span className="text-muted-foreground">{item.range}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Data Source Info */}
            <div className="border-t border-border pt-4">
              <h3 className="text-sm font-semibold text-foreground mb-3">Data Sources</h3>
              <div className="space-y-2 text-xs text-muted-foreground">
                <p>• OBIS (Ocean Biodiversity Information System)</p>
                <p>• Open-Meteo Marine Weather API</p>
                <p>• Real-time satellite observations</p>
              </div>
            </div>
          </motion.div>

          {/* Right Map Container */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1 bg-card/80 backdrop-blur-xl border border-border rounded-xl overflow-hidden relative"
          >
            {/* Map Header */}
            <div className="absolute top-4 left-4 right-4 z-[1000] flex items-center justify-between">
              <div className="flex items-center gap-2 bg-card/95 backdrop-blur-sm border border-border rounded-lg px-3 py-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                <span className="text-foreground font-medium">{filteredStations.length} Active Observations</span>
                <span className="text-muted-foreground">•</span>
                <span className="text-green-500 font-medium">OBIS API Active</span>
              </div>

              <Select value={mapStyle} onValueChange={setMapStyle}>
                <SelectTrigger className="w-32 bg-card/95 backdrop-blur-sm border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ocean">Ocean</SelectItem>
                  <SelectItem value="satellite">Satellite</SelectItem>
                  <SelectItem value="nautical">Nautical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 z-[999] bg-background/80 flex items-center justify-center">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-foreground font-medium">Loading real-time data from OBIS...</p>
                  <p className="text-muted-foreground text-sm">Fetching marine observations</p>
                </div>
              </div>
            )}

            {/* Leaflet Map */}
            <MapContainer
              center={[15.0, 75.0]}
              zoom={6}
              style={{ height: "calc(100vh - 200px)", width: "100%" }}
              className="z-0"
            >
              <TileLayer
                url={getTileLayer()}
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | Data: OBIS, Open-Meteo'
              />

              {/* Temperature Zones Layer */}
              {layers.temperatureZones && weather && (
                <>
                  <Circle
                    center={[19.0760, 72.8777]}
                    radius={50000}
                    pathOptions={{ color: "#00d4ff", fillColor: "#00d4ff", fillOpacity: 0.2 }}
                  />
                  <Circle
                    center={[15.2993, 74.1240]}
                    radius={60000}
                    pathOptions={{ color: "#ff8800", fillColor: "#ff8800", fillOpacity: 0.2 }}
                  />
                </>
              )}

              {/* Ocean Currents Layer */}
              {layers.oceanCurrents && (
                <>
                  <Polyline
                    positions={[
                      [20, 70],
                      [18, 72],
                      [16, 74],
                    ]}
                    pathOptions={{ color: "#00d4ff", weight: 3, dashArray: "5, 10" }}
                  />
                  <Polyline
                    positions={[
                      [18, 78],
                      [16, 80],
                      [14, 82],
                    ]}
                    pathOptions={{ color: "#00d4ff", weight: 3, dashArray: "5, 10" }}
                  />
                </>
              )}

              {/* Protected Areas Layer */}
              {layers.protectedAreas && (
                <Circle
                  center={[11.0, 76.0]}
                  radius={80000}
                  pathOptions={{ color: "#00ff9d", fillColor: "#00ff9d", fillOpacity: 0.1, weight: 2 }}
                />
              )}

              {/* Real Marine Observations from OBIS */}
              {filteredStations.map((station) => {
                const markerColor = getMarkerColor(station.abundance);
                const customIcon = L.divIcon({
                  className: "custom-marker",
                  html: `<div style="background-color: ${markerColor}; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px ${markerColor}, 0 2px 4px rgba(0,0,0,0.3); animation: pulse 2s infinite;"></div>`,
                  iconSize: [16, 16],
                });

                return (
                  <Marker key={station.id} position={[station.lat, station.lng]} icon={customIcon}>
                    <Popup className="custom-popup">
                      <div className="p-4 min-w-[300px] bg-card/95 backdrop-blur-sm rounded-lg border border-primary/20">
                        <div className="flex items-start gap-3 mb-3">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            <Fish className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <h3 className="font-bold text-primary text-sm">{station.species}</h3>
                            <p className="text-xs text-muted-foreground italic">{station.scientificName}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Location: {station.location}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div>
                            <span className="text-muted-foreground">Abundance:</span>
                            <span className="ml-2 font-semibold text-foreground">{station.abundance}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Depth:</span>
                            <span className="ml-2 font-semibold text-foreground">{station.depth}m</span>
                          </div>
                          {station.temperature && (
                            <div>
                              <span className="text-muted-foreground">Temperature:</span>
                              <span className="ml-2 font-semibold text-foreground">{station.temperature}°C</span>
                            </div>
                          )}
                          {station.date && (
                            <div>
                              <span className="text-muted-foreground">Observed:</span>
                              <span className="ml-2 font-semibold text-foreground">{new Date(station.date).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                        <div className="mt-3 pt-3 border-t border-border">
                          <p className="text-xs text-muted-foreground">Source: OBIS (Real-time API)</p>
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </motion.div>
        </div>
      </main>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.8;
          }
        }
        
        .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: none !important;
          padding: 0 !important;
        }
        
        .leaflet-popup-content {
          margin: 0 !important;
        }
        
        .leaflet-popup-tip {
          background: hsl(var(--card)) !important;
          border: 1px solid hsl(var(--primary) / 0.2) !important;
        }
      `}</style>
    </div>
  );
};

export default MarineMap;

import { useEffect, useRef, useState } from "react";
import { ExplorerFilters } from "@/pages/DataExplorer";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2 } from "lucide-react";
import { fetchOBISData } from "@/services/marineApi";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface MapViewProps {
  filters: ExplorerFilters;
}

export const MapView = ({ filters }: MapViewProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;
    const map = L.map(mapRef.current).setView([15.0, 72.0], 5);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '© OpenStreetMap contributors',
      className: "map-tiles",
    }).addTo(map);
    mapInstanceRef.current = map;
    return () => { map.remove(); mapInstanceRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const loadData = async () => {
      setLoading(true);
      // Clear existing markers
      map.eachLayer((layer) => { if (layer instanceof L.Marker || layer instanceof L.CircleMarker) map.removeLayer(layer); });

      const geometry = filters.location === "arabian-sea"
        ? "POLYGON((60 5, 60 25, 78 25, 78 5, 60 5))"
        : filters.location === "bay-of-bengal"
        ? "POLYGON((78 5, 78 22, 95 22, 95 5, 78 5))"
        : "POLYGON((68 5, 68 25, 90 25, 90 5, 68 5))";

      try {
        const data = await fetchOBISData({
          geometry,
          scientificName: filters.species !== "all" ? filters.species : undefined,
          limit: 200,
        });

        setCount(data.length);

        const markerColor = filters.dataType === "oceanographic" ? "#00d4ff" :
                           filters.dataType === "fisheries" ? "#ff8800" : "#00ff9d";

        data.filter(d => d.decimalLatitude && d.decimalLongitude).forEach((point) => {
          const marker = L.circleMarker([point.decimalLatitude, point.decimalLongitude], {
            radius: 5,
            fillColor: markerColor,
            color: "#fff",
            weight: 1,
            fillOpacity: 0.8,
          }).addTo(map);

          marker.bindPopup(`
            <div style="font-family: system-ui; padding: 8px; min-width: 200px;">
              <h3 style="margin: 0 0 8px 0; color: #00d4ff; font-size: 14px; font-weight: 600;">${point.scientificName}</h3>
              <div style="font-size: 12px; color: #666; line-height: 1.6;">
                <div><strong>Lat:</strong> ${point.decimalLatitude.toFixed(4)}</div>
                <div><strong>Lng:</strong> ${point.decimalLongitude.toFixed(4)}</div>
                ${point.depth != null ? `<div><strong>Depth:</strong> ${point.depth}m</div>` : ''}
                ${point.eventDate ? `<div><strong>Date:</strong> ${new Date(point.eventDate).toLocaleDateString()}</div>` : ''}
                <div><strong>Count:</strong> ${point.individualCount || 1}</div>
                <div><strong>Source:</strong> ${point.basisOfRecord}</div>
              </div>
            </div>
          `);
        });
      } catch (error) {
        console.error("Error loading map data:", error);
      } finally {
        setLoading(false);
      }

      if (filters.location === "arabian-sea") map.setView([15.0, 68.0], 6);
      else if (filters.location === "bay-of-bengal") map.setView([15.0, 85.0], 6);
      else if (filters.location === "indian-eez") map.setView([15.0, 75.0], 5);
      else map.setView([20.0, 78.0], 4);
    };

    loadData();
  }, [filters]);

  return (
    <div className="relative">
      {loading && (
        <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-background/60 backdrop-blur-sm rounded-lg">
          <Loader2 className="w-8 h-8 animate-spin text-primary mr-3" />
          <span className="text-muted-foreground">Fetching from OBIS...</span>
        </div>
      )}
      <div
        ref={mapRef}
        className="w-full h-[500px] rounded-lg overflow-hidden border border-border"
        style={{ background: "#0b1a2e" }}
      />
      
      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur-sm border border-border rounded-lg p-3 text-xs space-y-2 z-[1000]">
        <div className="font-semibold text-foreground mb-2">OBIS Data • {count} records</div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#00d4ff] border border-white"></div>
          <span className="text-muted-foreground">Oceanographic</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#ff8800] border border-white"></div>
          <span className="text-muted-foreground">Fisheries</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#00ff9d] border border-white"></div>
          <span className="text-muted-foreground">eDNA</span>
        </div>
      </div>
    </div>
  );
};

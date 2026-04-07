import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Loader2, MapPin, X } from "lucide-react";
import type { CoastalLocation } from "@/config/locations";

type NominatimResult = {
  place_id: number;
  lat: string;
  lon: string;
  display_name: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    region?: string;
    country?: string;
    country_code?: string;
  };
};

export interface CitySearchProps {
  onSelect: (location: CoastalLocation) => void;
  className?: string;
  placeholder?: string;
}

function toCoastalLocation(r: NominatimResult): CoastalLocation {
  const name = r.address?.city || r.address?.town || r.address?.village || r.display_name.split(",")[0] || "Selected location";
  const region = r.address?.state || r.address?.region || r.address?.country || "";

  return {
    id: `city-${r.place_id}`,
    name,
    lat: Number(r.lat),
    lng: Number(r.lon),
    region,
    description: r.display_name,
  };
}

export function CitySearch({ onSelect, className, placeholder = "Search any city…" }: CitySearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSearch = useMemo(() => query.trim().length >= 3, [query]);

  useEffect(() => {
    if (!canSearch) {
      setResults([]);
      setOpen(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    const t = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const url = new URL("https://nominatim.openstreetmap.org/search");
        url.searchParams.set("format", "jsonv2");
        url.searchParams.set("addressdetails", "1");
        url.searchParams.set("limit", "6");
        url.searchParams.set("q", query.trim());

        const res = await fetch(url.toString(), {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!res.ok) throw new Error(`Search failed (${res.status})`);
        const json = (await res.json()) as NominatimResult[];
        setResults(Array.isArray(json) ? json : []);
        setOpen(true);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setResults([]);
        setOpen(true);
        setError(e?.message || "Search failed");
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(t);
      controller.abort();
    };
  }, [canSearch, query]);

  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              if (canSearch) setOpen(true);
            }}
            placeholder={placeholder}
            className="pl-9 bg-input border-border"
          />
        </div>

        {query.length > 0 && (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
              setError(null);
            }}
            aria-label="Clear city search"
          >
            <X className="h-4 w-4" />
          </Button>
        )}

        {loading && (
          <div className="px-2">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {open && (
        <Card className="absolute mt-2 w-full z-50 bg-card/90 backdrop-blur border border-border overflow-hidden">
          <div className="p-2">
            {!canSearch ? (
              <div className="px-2 py-3 text-sm text-muted-foreground">Type at least 3 characters to search.</div>
            ) : error ? (
              <div className="px-2 py-3 text-sm text-destructive">{error}</div>
            ) : results.length === 0 ? (
              <div className="px-2 py-3 text-sm text-muted-foreground">No results.</div>
            ) : (
              <div className="space-y-1">
                {results.map((r) => {
                  const loc = toCoastalLocation(r);
                  return (
                    <button
                      key={r.place_id}
                      type="button"
                      onClick={() => {
                        onSelect(loc);
                        setQuery(loc.name);
                        setOpen(false);
                      }}
                      className="w-full text-left rounded-md px-3 py-2 hover:bg-accent/40 transition-colors"
                    >
                      <div className="text-sm font-medium text-foreground">{loc.name}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1">{loc.description}</div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

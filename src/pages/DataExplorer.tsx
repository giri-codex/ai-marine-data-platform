import { useState, useEffect } from "react";
import { Globe, Search, Download, FileText, Map as MapIcon, BarChart3 } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FilterPanel } from "@/components/data-explorer/FilterPanel";
import { MapView } from "@/components/data-explorer/MapView";
import { TableView } from "@/components/data-explorer/TableView";
import { ChartsView } from "@/components/data-explorer/ChartsView";
import { ResultsSummary } from "@/components/data-explorer/ResultsSummary";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

export interface ExplorerFilters {
  species: string;
  location: string;
  timeRange: [number, number];
  parameters: string[];
  dataType: "oceanographic" | "fisheries" | "edna";
}

const DataExplorer = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [filters, setFilters] = useState<ExplorerFilters>({
    species: "all",
    location: "arabian-sea",
    timeRange: [2020, 2025],
    parameters: ["temperature", "salinity"],
    dataType: "oceanographic",
  });
  const [activeView, setActiveView] = useState<"map" | "table" | "charts">("map");

  // Debounced search
  useEffect(() => {
    if (searchQuery.length > 2) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        setIsSearching(false);
        toast({
          title: "Search completed",
          description: `Found 1,234 records matching "${searchQuery}"`,
        });
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchQuery, toast]);

  const handleExport = (format: string) => {
    toast({
      title: `Exporting as ${format.toUpperCase()}`,
      description: "Download will begin shortly...",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1a2e] via-[#0d2038] to-[#0f2b4a] relative overflow-hidden">
      {/* Animated ocean waves background */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0b1a2e]/50"></div>
      </div>

      <div className="flex relative z-10">
        <AdminSidebar />

        <div className="flex-1 flex flex-col min-h-screen">
          <AdminHeader />

          <main className="flex-1 p-6 overflow-y-auto">
            {/* Breadcrumb */}
            <div className="mb-4 text-sm text-muted-foreground">
              Dashboard <span className="text-primary mx-2">›</span>
              <span className="text-primary">Data Explorer</span>
            </div>

            {/* Header Card */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card/80 backdrop-blur-xl border border-border rounded-xl p-6 mb-6"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-primary via-purple-400 to-purple-500 bg-clip-text text-transparent mb-2">
                    Data Explorer
                  </h1>
                  <p className="text-muted-foreground">
                    Query and visualize unified marine datasets from OBIS, fisheries logs, and eDNA sequences.
                  </p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search species, locations, parameters (e.g., Sardinella longiceps, Mumbai Coast, temperature >25°C)..."
                    className="pl-10 bg-background/50 border-border"
                  />
                </div>
                <Button
                  className="bg-gradient-to-r from-primary to-primary/80"
                  disabled={isSearching}
                >
                  {isSearching ? "Searching..." : "Explore"}
                </Button>
              </div>
            </motion.div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Left Filter Panel */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="lg:col-span-1"
              >
                <FilterPanel filters={filters} onFiltersChange={setFilters} />
              </motion.div>

              {/* Central View Area */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="lg:col-span-2"
              >
                <Card className="bg-card/80 backdrop-blur-xl border-border p-6">
                  <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)}>
                    <TabsList className="grid w-full grid-cols-3 mb-4">
                      <TabsTrigger value="map" className="gap-2">
                        <MapIcon className="w-4 h-4" />
                        Map
                      </TabsTrigger>
                      <TabsTrigger value="table" className="gap-2">
                        <FileText className="w-4 h-4" />
                        Table
                      </TabsTrigger>
                      <TabsTrigger value="charts" className="gap-2">
                        <BarChart3 className="w-4 h-4" />
                        Charts
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="map" className="mt-0">
                      <MapView filters={filters} />
                    </TabsContent>

                    <TabsContent value="table" className="mt-0">
                      <TableView filters={filters} />
                    </TabsContent>

                    <TabsContent value="charts" className="mt-0">
                      <ChartsView filters={filters} />
                    </TabsContent>
                  </Tabs>
                </Card>
              </motion.div>

              {/* Right Summary Panel */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="lg:col-span-1"
              >
                <ResultsSummary onExport={handleExport} />
              </motion.div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default DataExplorer;

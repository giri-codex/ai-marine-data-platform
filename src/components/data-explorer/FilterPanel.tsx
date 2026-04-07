import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ExplorerFilters } from "@/pages/DataExplorer";
import { Fish, Waves, Dna } from "lucide-react";

interface FilterPanelProps {
  filters: ExplorerFilters;
  onFiltersChange: (filters: ExplorerFilters) => void;
}

export const FilterPanel = ({ filters, onFiltersChange }: FilterPanelProps) => {
  const parameters = [
    { id: "temperature", label: "Temperature" },
    { id: "salinity", label: "Salinity" },
    { id: "ph", label: "pH" },
    { id: "biomass", label: "Biomass" },
    { id: "edna", label: "eDNA OTUs" },
    { id: "catch", label: "Fisheries Catch" },
  ];

  const updateFilter = (key: keyof ExplorerFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleParameter = (paramId: string) => {
    const newParams = filters.parameters.includes(paramId)
      ? filters.parameters.filter((p) => p !== paramId)
      : [...filters.parameters, paramId];
    updateFilter("parameters", newParams);
  };

  return (
    <Card className="bg-card/80 backdrop-blur-xl border-border p-6 space-y-6 sticky top-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Filters</h3>
      </div>

      {/* Species/Taxa */}
      <div className="space-y-2">
        <Label className="text-foreground">Species/Taxa</Label>
        <Select value={filters.species} onValueChange={(v) => updateFilter("species", v)}>
          <SelectTrigger className="bg-background/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Species</SelectItem>
            <SelectItem value="fish">Fish</SelectItem>
            <SelectItem value="mollusks">Mollusks</SelectItem>
            <SelectItem value="plankton">Plankton</SelectItem>
            <SelectItem value="crustaceans">Crustaceans</SelectItem>
          </SelectContent>
        </Select>
        <Input
          placeholder="Search species..."
          className="bg-background/50"
        />
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label className="text-foreground">Location</Label>
        <Select value={filters.location} onValueChange={(v) => updateFilter("location", v)}>
          <SelectTrigger className="bg-background/50">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="arabian-sea">Arabian Sea</SelectItem>
            <SelectItem value="bay-of-bengal">Bay of Bengal</SelectItem>
            <SelectItem value="indian-eez">Indian EEZ</SelectItem>
            <SelectItem value="global">Global</SelectItem>
          </SelectContent>
        </Select>
        
        {/* Mini Map Preview */}
        <div className="h-32 bg-background/50 rounded-lg border border-border flex items-center justify-center text-muted-foreground text-sm">
          {filters.location === "arabian-sea" ? "Arabian Sea Region" : 
           filters.location === "bay-of-bengal" ? "Bay of Bengal Region" : 
           "Map Preview"}
        </div>
      </div>

      {/* Time Range */}
      <div className="space-y-2">
        <Label className="text-foreground">
          Time Range: {filters.timeRange[0]} - {filters.timeRange[1]}
        </Label>
        <Slider
          value={filters.timeRange}
          onValueChange={(v) => updateFilter("timeRange", v)}
          min={2015}
          max={2025}
          step={1}
          className="py-4"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Jan {filters.timeRange[0]}</span>
          <span>Dec {filters.timeRange[1]}</span>
        </div>
      </div>

      {/* Parameters */}
      <div className="space-y-2">
        <Label className="text-foreground">Parameters</Label>
        <div className="space-y-2">
          {parameters.map((param) => (
            <div key={param.id} className="flex items-center space-x-2">
              <Checkbox
                id={param.id}
                checked={filters.parameters.includes(param.id)}
                onCheckedChange={() => toggleParameter(param.id)}
              />
              <label
                htmlFor={param.id}
                className="text-sm text-foreground cursor-pointer"
              >
                {param.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Data Type */}
      <div className="space-y-2">
        <Label className="text-foreground">Data Type</Label>
        <Tabs value={filters.dataType} onValueChange={(v) => updateFilter("dataType", v)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="oceanographic" className="text-xs">
              <Waves className="w-3 h-3 mr-1" />
              Ocean
            </TabsTrigger>
            <TabsTrigger value="fisheries" className="text-xs">
              <Fish className="w-3 h-3 mr-1" />
              Fish
            </TabsTrigger>
            <TabsTrigger value="edna" className="text-xs">
              <Dna className="w-3 h-3 mr-1" />
              eDNA
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Active Filters Summary */}
      <div className="pt-4 border-t border-border">
        <Label className="text-foreground mb-2 block">Active Filters</Label>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{filters.species}</Badge>
          <Badge variant="secondary">{filters.location}</Badge>
          <Badge variant="secondary">{filters.parameters.length} params</Badge>
          <Badge variant="secondary">{filters.dataType}</Badge>
        </div>
      </div>
    </Card>
  );
};

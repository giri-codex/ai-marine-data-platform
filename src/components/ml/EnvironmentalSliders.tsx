import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { MLParams } from "@/utils/mlModel";

interface EnvironmentalSlidersProps {
  params: MLParams;
  onParamsChange: (params: MLParams) => void;
  autoPredictEnabled: boolean;
  onAutoPredictChange: (enabled: boolean) => void;
}

export const EnvironmentalSliders = ({
  params,
  onParamsChange,
  autoPredictEnabled,
  onAutoPredictChange
}: EnvironmentalSlidersProps) => {
  const controls = [
    { 
      key: "temperature" as keyof MLParams, 
      label: "Temperature", 
      min: 20, 
      max: 32, 
      step: 0.1, 
      unit: "°C",
      color: "text-red-400",
      optimal: "24-28°C"
    },
    { 
      key: "salinity" as keyof MLParams, 
      label: "Salinity", 
      min: 30, 
      max: 37, 
      step: 0.1, 
      unit: "PSU",
      color: "text-blue-400",
      optimal: "33-36 PSU"
    },
    { 
      key: "ph" as keyof MLParams, 
      label: "pH Level", 
      min: 7.5, 
      max: 8.5, 
      step: 0.1, 
      unit: "",
      color: "text-green-400",
      optimal: "8.0-8.2"
    },
    { 
      key: "oxygen" as keyof MLParams, 
      label: "Dissolved Oxygen", 
      min: 4, 
      max: 8, 
      step: 0.1, 
      unit: "mg/L",
      color: "text-cyan-400",
      optimal: ">6 mg/L"
    },
    { 
      key: "depth" as keyof MLParams, 
      label: "Depth", 
      min: 10, 
      max: 1000, 
      step: 5, 
      unit: "m",
      color: "text-purple-400",
      optimal: "Coastal: 10-50m"
    },
    { 
      key: "turbidity" as keyof MLParams, 
      label: "Turbidity", 
      min: 0, 
      max: 10, 
      step: 0.1, 
      unit: "NTU",
      color: "text-yellow-400",
      optimal: "Clear: <3 NTU"
    },
    { 
      key: "nutrients" as keyof MLParams, 
      label: "Nutrients", 
      min: 10, 
      max: 80, 
      step: 1, 
      unit: "µg/L",
      color: "text-orange-400",
      optimal: "30-50 µg/L"
    },
  ];

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border h-fit">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Environmental Parameters
        </CardTitle>
        <div className="flex items-center justify-between pt-4">
          <Label htmlFor="auto-predict" className="text-sm text-foreground">
            Auto-predict
          </Label>
          <Switch
            id="auto-predict"
            checked={autoPredictEnabled}
            onCheckedChange={onAutoPredictChange}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {controls.map((control) => (
          <div key={control.key} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm text-foreground">{control.label}</Label>
              <span className={`text-sm font-bold ${control.color}`}>
                {params[control.key].toFixed(control.step < 1 ? 1 : 0)} {control.unit}
              </span>
            </div>
            <Slider
              value={[params[control.key]]}
              onValueChange={(value) => 
                onParamsChange({ ...params, [control.key]: value[0] })
              }
              min={control.min}
              max={control.max}
              step={control.step}
              className="w-full"
            />
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{control.min} {control.unit}</span>
              <span className={control.color}>{control.optimal}</span>
              <span className="text-muted-foreground">{control.max} {control.unit}</span>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

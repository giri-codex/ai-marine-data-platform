import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { EnvironmentalParams } from "@/utils/ecosystemSimulation";

interface EnvironmentalControlsProps {
  params: EnvironmentalParams;
  onParamsChange: (params: EnvironmentalParams) => void;
  isSimulating: boolean;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

export const EnvironmentalControls = ({
  params,
  onParamsChange,
  isSimulating,
  speed,
  onSpeedChange
}: EnvironmentalControlsProps) => {
  const controls = [
    { 
      key: "temperature" as keyof EnvironmentalParams, 
      label: "Temperature", 
      min: 20, 
      max: 32, 
      step: 0.1, 
      unit: "°C",
      color: "text-red-400"
    },
    { 
      key: "salinity" as keyof EnvironmentalParams, 
      label: "Salinity", 
      min: 30, 
      max: 37, 
      step: 0.1, 
      unit: "PSU",
      color: "text-cyan-400"
    },
    { 
      key: "ph" as keyof EnvironmentalParams, 
      label: "pH Level", 
      min: 7.8, 
      max: 8.3, 
      step: 0.1, 
      unit: "",
      color: "text-purple-400"
    },
    { 
      key: "oxygen" as keyof EnvironmentalParams, 
      label: "Oxygen", 
      min: 4, 
      max: 8, 
      step: 0.1, 
      unit: "mg/L",
      color: "text-purple-400"
    },
    { 
      key: "turbidity" as keyof EnvironmentalParams, 
      label: "Turbidity", 
      min: 0, 
      max: 10, 
      step: 0.1, 
      unit: "NTU",
      color: "text-orange-400"
    },
    { 
      key: "nutrients" as keyof EnvironmentalParams, 
      label: "Nutrients", 
      min: 0, 
      max: 100, 
      step: 1, 
      unit: "µg/L",
      color: "text-green-400"
    },
  ];

  return (
    <Card className="bg-card/50 backdrop-blur-sm border border-border h-fit">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">
          Environmental Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {controls.map((control) => (
          <div key={control.key} className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm text-foreground">{control.label}</Label>
              <span className={`text-sm font-bold ${control.color}`}>
                {params[control.key].toFixed(1)} {control.unit}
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
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{control.min} {control.unit}</span>
              <span>{control.max} {control.unit}</span>
            </div>
          </div>
        ))}

        <div className="pt-4 border-t border-border space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="auto-sim" className="text-sm text-foreground">
              Auto Simulation
            </Label>
            <Switch
              id="auto-sim"
              checked={isSimulating}
              disabled
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm text-foreground">Speed</Label>
              <span className="text-sm font-bold text-primary">{speed}x</span>
            </div>
            <Slider
              value={[speed]}
              onValueChange={(value) => onSpeedChange(value[0])}
              min={0.5}
              max={5}
              step={0.5}
              className="w-full"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export interface MLParams {
  temperature: number;
  salinity: number;
  ph: number;
  oxygen: number;
  depth: number;
  turbidity: number;
  nutrients: number;
}

export interface PredictionResult {
  fishCount: number;
  diversity: number;
  biomass: number;
  confidence: number;
  status: 'excellent' | 'good' | 'average' | 'below-average' | 'poor';
  diversityStatus: 'excellent' | 'good' | 'limited' | 'poor';
}

export interface HistoryPoint {
  timestamp: string;
  fishCount: number;
  diversity: number;
}

export const featureWeights = {
  depth: 0.75,
  turbidity: 0.68,
  nutrients: 0.62,
  salinity: 0.55,
  ph: 0.48,
  oxygen: 0.42,
  temperature: 0.35,
};

function normalize(value: number, min: number, max: number): number {
  return (value - min) / (max - min);
}

function gaussian(x: number, mean: number, stdDev: number): number {
  return Math.exp(-Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2)));
}

export function calculatePrediction(params: MLParams): PredictionResult {
  // Feature scoring (0-1)
  const tempScore = gaussian(params.temperature, 26, 3);
  const salinityScore = gaussian(params.salinity, 34.5, 2);
  const phScore = gaussian(params.ph, 8.1, 0.3);
  const oxygenScore = Math.min(params.oxygen / 7, 1);
  const depthScore = params.depth < 50 ? 0.9 : params.depth < 100 ? 0.7 : 0.5;
  const turbidityScore = Math.max(0, 1 - params.turbidity / 10);
  const nutrientScore = gaussian(params.nutrients, 40, 15);

  // Weighted prediction (Random Forest simulation)
  const weightedScore = 
    tempScore * featureWeights.temperature +
    salinityScore * featureWeights.salinity +
    phScore * featureWeights.ph +
    oxygenScore * featureWeights.oxygen +
    depthScore * featureWeights.depth +
    turbidityScore * featureWeights.turbidity +
    nutrientScore * featureWeights.nutrients;

  const totalWeight = Object.values(featureWeights).reduce((a, b) => a + b, 0);
  const normalizedScore = weightedScore / totalWeight;

  // Calculate predictions
  const baseFishCount = 1200;
  const fishCount = Math.max(
    Math.round(baseFishCount * normalizedScore + (Math.random() - 0.5) * 100),
    50
  );

  const baseDiversity = 8;
  const diversity = Math.max(
    Math.round((baseDiversity * normalizedScore + (Math.random() - 0.5) * 0.5) * 10) / 10,
    1.0
  );

  const biomass = Math.round(fishCount * 7.45) / 1000; // in tons

  // Confidence calculation
  const paramVariance = [
    Math.abs(params.temperature - 26) / 6,
    Math.abs(params.salinity - 34.5) / 3.5,
    Math.abs(params.ph - 8.1) / 0.5,
    Math.abs(params.oxygen - 6.5) / 2,
    Math.abs(params.depth - 25) / 500,
    Math.abs(params.turbidity - 3) / 5,
    Math.abs(params.nutrients - 40) / 35,
  ].reduce((a, b) => a + b, 0) / 7;

  const confidence = Math.round(Math.max(78, Math.min(98, 98 - paramVariance * 30)));

  // Status determination
  let status: PredictionResult['status'];
  if (fishCount > 1000) status = 'excellent';
  else if (fishCount > 750) status = 'good';
  else if (fishCount > 500) status = 'average';
  else if (fishCount > 300) status = 'below-average';
  else status = 'poor';

  let diversityStatus: PredictionResult['diversityStatus'];
  if (diversity > 7) diversityStatus = 'excellent';
  else if (diversity > 5.5) diversityStatus = 'good';
  else if (diversity > 4) diversityStatus = 'limited';
  else diversityStatus = 'poor';

  return {
    fishCount,
    diversity,
    biomass,
    confidence,
    status,
    diversityStatus,
  };
}

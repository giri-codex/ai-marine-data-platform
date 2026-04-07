// ML Model utilities - Mock Random Forest predictions

const featureWeights = {
  depth: 0.75,
  turbidity: 0.68,
  nutrients: 0.62,
  salinity: 0.55,
  ph: 0.48,
  oxygen: 0.42,
  temperature: 0.35
};

const gaussian = (x, mean, stdDev) => {
  return Math.exp(-Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2)));
};

export const calculatePrediction = (params) => {
  const {
    temperature = 26,
    salinity = 34.5,
    ph = 8.1,
    oxygen = 6.5,
    depth = 50,
    turbidity = 3,
    nutrients = 40
  } = params;

  // Feature scoring (0-1)
  const tempScore = gaussian(temperature, 26, 3);
  const salinityScore = gaussian(salinity, 34.5, 2);
  const phScore = gaussian(ph, 8.1, 0.3);
  const oxygenScore = Math.min(oxygen / 7, 1);
  const depthScore = depth < 50 ? 0.9 : depth < 100 ? 0.7 : 0.5;
  const turbidityScore = Math.max(0, 1 - turbidity / 10);
  const nutrientScore = gaussian(nutrients, 40, 15);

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
    Math.abs(temperature - 26) / 6,
    Math.abs(salinity - 34.5) / 3.5,
    Math.abs(ph - 8.1) / 0.5,
    Math.abs(oxygen - 6.5) / 2,
    Math.abs(depth - 25) / 500,
    Math.abs(turbidity - 3) / 5,
    Math.abs(nutrients - 40) / 35,
  ].reduce((a, b) => a + b, 0) / 7;

  const confidence = Math.round(Math.max(78, Math.min(98, 98 - paramVariance * 30)));

  // Status determination
  let status;
  if (fishCount > 1000) status = 'excellent';
  else if (fishCount > 750) status = 'good';
  else if (fishCount > 500) status = 'average';
  else if (fishCount > 300) status = 'below-average';
  else status = 'poor';

  let diversityStatus;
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
    featureImportance: featureWeights
  };
};

// Mock fish species classifier
export const classifyFishImage = (imageData) => {
  const species = [
    { name: 'Sardinella longiceps', common: 'Oil Sardine', confidence: 0.96 },
    { name: 'Rastrelliger kanagurta', common: 'Indian Mackerel', confidence: 0.94 },
    { name: 'Katsuwonus pelamis', common: 'Skipjack Tuna', confidence: 0.92 },
    { name: 'Thunnus albacares', common: 'Yellowfin Tuna', confidence: 0.89 },
    { name: 'Lutjanus argentimaculatus', common: 'Mangrove Red Snapper', confidence: 0.87 }
  ];

  // Simulate classification with random species
  const primary = species[Math.floor(Math.random() * species.length)];
  const alternatives = species
    .filter(s => s.name !== primary.name)
    .slice(0, 3)
    .map(s => ({ ...s, confidence: 0.1 + Math.random() * 0.3 }));

  return {
    primary: {
      ...primary,
      confidence: 0.85 + Math.random() * 0.13
    },
    alternatives,
    processingTime: 150 + Math.floor(Math.random() * 100),
    modelVersion: 'FishNet-v2.1'
  };
};

export default { calculatePrediction, classifyFishImage };

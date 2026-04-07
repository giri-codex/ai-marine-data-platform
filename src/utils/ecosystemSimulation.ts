export interface EnvironmentalParams {
  temperature: number;
  salinity: number;
  ph: number;
  oxygen: number;
  turbidity: number;
  nutrients: number;
}

export interface SpeciesData {
  name: string;
  scientificName: string;
  population: number;
  biomass: number;
  survivalRate: number;
  change: number;
  optimalTemp: [number, number];
  optimalPH: [number, number];
  icon: string;
}

export interface EcosystemState {
  species: SpeciesData[];
  ecosystemHealth: number;
  biodiversityIndex: number;
  totalFish: number;
  timestamp: Date;
}

export const initialParams: EnvironmentalParams = {
  temperature: 26.0,
  salinity: 34.0,
  ph: 8.0,
  oxygen: 6.0,
  turbidity: 3.0,
  nutrients: 40,
};

const baseSpecies: Omit<SpeciesData, 'population' | 'biomass' | 'survivalRate' | 'change'>[] = [
  {
    name: "Yellowfin Tuna",
    scientificName: "Thunnus albacares",
    optimalTemp: [26, 30],
    optimalPH: [7.9, 8.1],
    icon: "🐟"
  },
  {
    name: "Oil Sardine",
    scientificName: "Sardinella longiceps",
    optimalTemp: [24, 28],
    optimalPH: [7.8, 8.2],
    icon: "🐠"
  },
  {
    name: "Indian Mackerel",
    scientificName: "Rastrelliger kanagurta",
    optimalTemp: [25, 29],
    optimalPH: [7.9, 8.2],
    icon: "🐡"
  },
  {
    name: "Silver Pomfret",
    scientificName: "Pampus argenteus",
    optimalTemp: [20, 26],
    optimalPH: [7.8, 8.1],
    icon: "🐟"
  },
  {
    name: "Tiger Prawn",
    scientificName: "Penaeus monodon",
    optimalTemp: [24, 30],
    optimalPH: [7.5, 8.5],
    icon: "🦐"
  }
];

const initialPopulations = [1200, 8500, 6200, 4950, 2800];
const biomassMultipliers = [12.5, 2.94, 4.3, 3.8, 1.2];

function gaussian(x: number, mean: number, stdDev: number): number {
  return Math.exp(-Math.pow(x - mean, 2) / (2 * Math.pow(stdDev, 2)));
}

function calculateSurvivalRate(
  params: EnvironmentalParams,
  optimalTemp: [number, number],
  optimalPH: [number, number]
): number {
  const tempMid = (optimalTemp[0] + optimalTemp[1]) / 2;
  const phMid = (optimalPH[0] + optimalPH[1]) / 2;
  
  const tempFitness = gaussian(params.temperature, tempMid, 3);
  const phFitness = gaussian(params.ph, phMid, 0.3);
  const oxygenFitness = Math.min(params.oxygen / 7, 1);
  const turbidityFitness = Math.max(0, 1 - params.turbidity / 10);
  
  return (tempFitness * 0.4 + phFitness * 0.3 + oxygenFitness * 0.2 + turbidityFitness * 0.1) * 100;
}

export function calculateEcosystemState(
  params: EnvironmentalParams,
  timeStep: number
): EcosystemState {
  const species: SpeciesData[] = baseSpecies.map((spec, idx) => {
    const survivalRate = calculateSurvivalRate(params, spec.optimalTemp, spec.optimalPH);
    const decayFactor = Math.pow(survivalRate / 100, timeStep * 0.1);
    const noise = 1 + (Math.random() - 0.5) * 0.1;
    
    const population = Math.max(
      Math.round(initialPopulations[idx] * decayFactor * noise),
      50
    );
    
    const change = ((population - initialPopulations[idx]) / initialPopulations[idx]) * 100;
    const biomass = Math.round(population * biomassMultipliers[idx]);
    
    return {
      ...spec,
      population,
      biomass,
      survivalRate: Math.round(survivalRate),
      change: Math.round(change * 10) / 10
    };
  });

  const totalFish = species.reduce((sum, s) => sum + s.population, 0);
  const avgSurvival = species.reduce((sum, s) => sum + s.survivalRate, 0) / species.length;
  const ecosystemHealth = Math.round(avgSurvival);
  
  const shannon = species.reduce((sum, s) => {
    const p = s.population / totalFish;
    return sum - (p * Math.log(p));
  }, 0);
  const biodiversityIndex = Math.round(shannon * 100) / 100;

  return {
    species,
    ecosystemHealth,
    biodiversityIndex,
    totalFish,
    timestamp: new Date()
  };
}

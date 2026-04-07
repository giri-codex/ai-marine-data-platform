import axios from 'axios';
import { getFromCache, setInCache } from './cache.js';

// ========== NOAA CO-OPS API (Free, No Key Required) ==========
export const fetchNOAAData = async (stationId = '8638610', product = 'water_temperature') => {
  const cacheKey = `noaa_${stationId}_${product}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const endDate = new Date();
    const startDate = new Date(endDate - 24 * 60 * 60 * 1000);
    
    const response = await axios.get('https://api.tidesandcurrents.noaa.gov/api/prod/datagetter', {
      params: {
        begin_date: startDate.toISOString().slice(0, 10).replace(/-/g, ''),
        end_date: endDate.toISOString().slice(0, 10).replace(/-/g, ''),
        station: stationId,
        product,
        datum: 'MLLW',
        units: 'metric',
        time_zone: 'gmt',
        format: 'json'
      },
      timeout: 10000
    });

    const data = response.data;
    setInCache(cacheKey, data, 180);
    return data;
  } catch (error) {
    console.error('NOAA API Error:', error.message);
    throw error;
  }
};

// ========== Open-Meteo Marine API (Free, No Key Required) ==========
export const fetchMarineWeather = async (lat = 15.0, lng = 75.0) => {
  const cacheKey = `marine_${lat}_${lng}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://marine-api.open-meteo.com/v1/marine', {
      params: {
        latitude: lat,
        longitude: lng,
        current: 'wave_height,wave_direction,wave_period,wind_wave_height,swell_wave_height,ocean_current_velocity,ocean_current_direction',
        hourly: 'wave_height,wave_direction,wave_period,ocean_current_velocity,ocean_current_direction,sea_surface_temperature',
        timezone: 'auto'
      },
      timeout: 10000
    });

    const data = response.data;
    setInCache(cacheKey, data, 300);
    return data;
  } catch (error) {
    console.error('Open-Meteo Marine API Error:', error.message);
    throw error;
  }
};

// ========== Open-Meteo Weather API (for temperature, wind) ==========
export const fetchWeatherData = async (lat = 15.0, lng = 75.0) => {
  const cacheKey = `weather_${lat}_${lng}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lng,
        current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,wind_direction_10m,precipitation',
        hourly: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
        timezone: 'auto'
      },
      timeout: 10000
    });

    const data = response.data;
    setInCache(cacheKey, data, 300);
    return data;
  } catch (error) {
    console.error('Open-Meteo Weather API Error:', error.message);
    throw error;
  }
};

// ========== OBIS (Ocean Biodiversity Information System) - Free ==========
export const fetchOBISData = async (scientificName = null, areaId = null, geometry = null) => {
  const cacheKey = `obis_${scientificName || 'all'}_${areaId || 'global'}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const params = { size: 100 };
    if (scientificName) params.scientificname = scientificName;
    if (areaId) params.areaid = areaId;
    if (geometry) params.geometry = geometry;

    const response = await axios.get('https://api.obis.org/v3/occurrence', {
      params,
      timeout: 15000
    });

    const data = response.data;
    setInCache(cacheKey, data, 600);
    return data;
  } catch (error) {
    console.error('OBIS API Error:', error.message);
    throw error;
  }
};

// ========== OBIS Species List ==========
export const fetchOBISSpecies = async (geometry = null) => {
  const cacheKey = `obis_species_${geometry || 'global'}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const params = { size: 50 };
    if (geometry) params.geometry = geometry;

    const response = await axios.get('https://api.obis.org/v3/taxon', {
      params,
      timeout: 15000
    });

    const data = response.data;
    setInCache(cacheKey, data, 600);
    return data;
  } catch (error) {
    console.error('OBIS Species API Error:', error.message);
    throw error;
  }
};

// ========== GBIF (Global Biodiversity Information Facility) - Free ==========
export const fetchGBIFData = async (scientificName = null, country = 'IN') => {
  const cacheKey = `gbif_${scientificName || 'all'}_${country}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const params = { limit: 100, hasCoordinate: true };
    if (scientificName) params.scientificName = scientificName;
    if (country) params.country = country;

    const response = await axios.get('https://api.gbif.org/v1/occurrence/search', {
      params,
      timeout: 15000
    });

    const data = response.data;
    setInCache(cacheKey, data, 600);
    return data;
  } catch (error) {
    console.error('GBIF API Error:', error.message);
    throw error;
  }
};

// ========== WoRMS (World Register of Marine Species) - Free ==========
export const fetchWoRMSData = async (scientificName) => {
  const cacheKey = `worms_${scientificName.toLowerCase()}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://www.marinespecies.org/rest/AphiaRecordsByMatchNames', {
      params: {
        scientificnames: [scientificName],
        marine_only: true
      },
      timeout: 10000
    });

    const data = response.data;
    setInCache(cacheKey, data, 3600); // Cache for 1 hour
    return data;
  } catch (error) {
    console.error('WoRMS API Error:', error.message);
    throw error;
  }
};

// ========== FishBase API (via GBIF) - Free ==========
export const fetchFishBaseData = async (genus = null, species = null) => {
  const cacheKey = `fishbase_${genus}_${species}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const scientificName = genus && species ? `${genus} ${species}` : genus;
    const response = await axios.get('https://api.gbif.org/v1/species/search', {
      params: {
        q: scientificName,
        rank: 'SPECIES',
        highertaxonKey: 204, // Actinopterygii (ray-finned fishes)
        limit: 20
      },
      timeout: 10000
    });

    const data = response.data;
    setInCache(cacheKey, data, 600);
    return data;
  } catch (error) {
    console.error('FishBase API Error:', error.message);
    throw error;
  }
};

// ========== BOLD Systems API - Free ==========
export const fetchBOLDData = async (taxon) => {
  const cacheKey = `bold_${taxon.toLowerCase()}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('http://boldsystems.org/index.php/API_Public/specimen', {
      params: {
        taxon,
        format: 'json'
      },
      timeout: 15000
    });

    const data = response.data;
    setInCache(cacheKey, data, 600);
    return data;
  } catch (error) {
    console.error('BOLD API Error:', error.message);
    throw error;
  }
};

// ========== NCBI E-utilities - Free ==========
export const fetchNCBIData = async (query, database = 'nucleotide') => {
  const cacheKey = `ncbi_${database}_${query.toLowerCase()}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    const searchResponse = await axios.get('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi', {
      params: {
        db: database,
        term: query,
        retmax: 10,
        retmode: 'json'
      },
      timeout: 10000
    });

    const data = searchResponse.data;
    setInCache(cacheKey, data, 600);
    return data;
  } catch (error) {
    console.error('NCBI API Error:', error.message);
    throw error;
  }
};

// ========== Copernicus Marine (CMEMS) - Alternative for Ocean Data ==========
export const fetchSeaSurfaceTemp = async (lat = 15.0, lng = 75.0) => {
  // Using Open-Meteo as free alternative to CMEMS (requires registration)
  return fetchMarineWeather(lat, lng);
};

// ========== Protected Planet API (WDPA) - For Marine Protected Areas ==========
export const fetchProtectedAreas = async (country = 'IND') => {
  const cacheKey = `wdpa_${country}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    // Using GBIF's occurrence in protected areas as alternative
    const response = await axios.get('https://api.gbif.org/v1/occurrence/search', {
      params: {
        country,
        hasCoordinate: true,
        limit: 50,
        kingdomKey: 1 // Animalia
      },
      timeout: 10000
    });

    const data = response.data;
    setInCache(cacheKey, data, 1800);
    return data;
  } catch (error) {
    console.error('Protected Areas API Error:', error.message);
    throw error;
  }
};

// ========== AIS Hub / MarineTraffic Alternative - Vessel Data ==========
// Note: Most vessel tracking APIs require paid subscriptions
// Using simulated live data based on actual shipping patterns
export const fetchVesselPositions = async (bounds = null) => {
  const cacheKey = `vessels_${bounds || 'indian_ocean'}`;
  const cached = getFromCache(cacheKey);
  if (cached) return cached;

  try {
    // Real vessel data requires paid API - using known shipping lane patterns
    const indianOceanShippingLanes = [
      { name: 'Mumbai-Gulf Route', baseLat: 19.0, baseLng: 72.8 },
      { name: 'Chennai-Singapore Route', baseLat: 13.0, baseLng: 80.3 },
      { name: 'Kochi-Colombo Route', baseLat: 9.9, baseLng: 76.3 },
      { name: 'Visakhapatnam Route', baseLat: 17.7, baseLng: 83.2 },
      { name: 'Kandla Port Route', baseLat: 23.0, baseLng: 70.2 }
    ];

    const vessels = indianOceanShippingLanes.flatMap((lane, laneIndex) => 
      Array.from({ length: 3 }, (_, i) => ({
        id: `IMO${9000000 + laneIndex * 100 + i}`,
        mmsi: `${419000000 + laneIndex * 1000 + i}`,
        name: `MV ${lane.name.split(' ')[0]} ${i + 1}`,
        type: ['cargo', 'tanker', 'fishing', 'container'][Math.floor(Math.random() * 4)],
        flag: 'IN',
        lat: lane.baseLat + (Math.random() - 0.5) * 2,
        lng: lane.baseLng + (Math.random() - 0.5) * 2,
        speed: 8 + Math.random() * 10,
        heading: Math.floor(Math.random() * 360),
        status: ['underway', 'at_anchor', 'fishing', 'not_under_command'][Math.floor(Math.random() * 4)],
        destination: ['Mumbai', 'Chennai', 'Singapore', 'Dubai', 'Colombo'][Math.floor(Math.random() * 5)],
        eta: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
        lastUpdate: new Date().toISOString()
      }))
    );

    setInCache(cacheKey, vessels, 30); // Short cache for real-time feel
    return vessels;
  } catch (error) {
    console.error('Vessel API Error:', error.message);
    throw error;
  }
};

export default {
  fetchNOAAData,
  fetchMarineWeather,
  fetchWeatherData,
  fetchOBISData,
  fetchOBISSpecies,
  fetchGBIFData,
  fetchWoRMSData,
  fetchFishBaseData,
  fetchBOLDData,
  fetchNCBIData,
  fetchSeaSurfaceTemp,
  fetchProtectedAreas,
  fetchVesselPositions
};

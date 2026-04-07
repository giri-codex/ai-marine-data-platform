// Real-time Marine Data API Services
// Fetches data from public marine APIs: OBIS, Open-Meteo, GBIF, WoRMS

export interface MarineStation {
  id: string;
  name: string;
  species: string;
  scientificName: string;
  lat: number;
  lng: number;
  abundance: number;
  temperature?: number;
  salinity?: number;
  depth?: number;
  date?: string;
  location: string;
}

export interface MarineWeather {
  temperature: number;
  waveHeight: number;
  wavePeriod: number;
  windSpeed: number;
  windDirection: number;
  seaSurfaceTemp: number;
}

export interface SpeciesOccurrence {
  scientificName: string;
  vernacularName?: string;
  decimalLatitude: number;
  decimalLongitude: number;
  eventDate?: string;
  depth?: number;
  basisOfRecord: string;
  datasetName?: string;
  individualCount?: number;
}

// OBIS - Ocean Biodiversity Information System
export async function fetchOBISData(params?: {
  scientificName?: string;
  geometry?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<SpeciesOccurrence[]> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.scientificName) queryParams.append('scientificname', params.scientificName);
    if (params?.geometry) queryParams.append('geometry', params.geometry);
    if (params?.startDate) queryParams.append('startdate', params.startDate);
    if (params?.endDate) queryParams.append('enddate', params.endDate);
    queryParams.append('size', String(params?.limit || 100));

    const response = await fetch(`https://api.obis.org/v3/occurrence?${queryParams}`);
    if (!response.ok) throw new Error('OBIS API error');
    
    const data = await response.json();
    return data.results?.map((item: any) => ({
      scientificName: item.scientificName || 'Unknown',
      vernacularName: item.vernacularName,
      decimalLatitude: item.decimalLatitude,
      decimalLongitude: item.decimalLongitude,
      eventDate: item.eventDate,
      depth: item.depth,
      basisOfRecord: item.basisOfRecord || 'Occurrence',
      datasetName: item.datasetName,
      individualCount: item.individualCount || 1,
    })) || [];
  } catch (error) {
    console.error('OBIS fetch error:', error);
    return [];
  }
}

// Open-Meteo Marine Weather API
export async function fetchMarineWeather(lat: number = 15.0, lng: number = 75.0): Promise<MarineWeather | null> {
  try {
    const response = await fetch(
      `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&current=wave_height,wave_period,wave_direction,wind_wave_height,swell_wave_height&hourly=wave_height,wave_period,sea_surface_temperature`
    );
    if (!response.ok) throw new Error('Open-Meteo Marine API error');
    
    const data = await response.json();
    const current = data.current || {};
    const hourly = data.hourly || {};
    
    return {
      temperature: hourly.sea_surface_temperature?.[0] || 26.5,
      waveHeight: current.wave_height || 1.2,
      wavePeriod: current.wave_period || 8,
      windSpeed: current.wind_wave_height || 0.5,
      windDirection: current.wave_direction || 180,
      seaSurfaceTemp: hourly.sea_surface_temperature?.[0] || 27,
    };
  } catch (error) {
    console.error('Marine weather fetch error:', error);
    return null;
  }
}

// Open-Meteo Standard Weather API
export async function fetchWeatherData(lat: number = 15.0, lng: number = 75.0) {
  try {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,precipitation&hourly=temperature_2m,relative_humidity_2m`
    );
    if (!response.ok) throw new Error('Open-Meteo Weather API error');
    
    const data = await response.json();
    return {
      temperature: data.current?.temperature_2m,
      humidity: data.current?.relative_humidity_2m,
      windSpeed: data.current?.wind_speed_10m,
      precipitation: data.current?.precipitation,
      hourlyTemp: data.hourly?.temperature_2m || [],
      hourlyHumidity: data.hourly?.relative_humidity_2m || [],
    };
  } catch (error) {
    console.error('Weather fetch error:', error);
    return null;
  }
}

// GBIF - Global Biodiversity Information Facility
export async function fetchGBIFSpecies(params?: {
  scientificName?: string;
  country?: string;
  geometry?: string;
  limit?: number;
}): Promise<SpeciesOccurrence[]> {
  try {
    const queryParams = new URLSearchParams();
    if (params?.scientificName) queryParams.append('scientificName', params.scientificName);
    if (params?.country) queryParams.append('country', params.country);
    if (params?.geometry) queryParams.append('geometry', params.geometry);
    queryParams.append('limit', String(params?.limit || 50));
    queryParams.append('hasCoordinate', 'true');

    const response = await fetch(`https://api.gbif.org/v1/occurrence/search?${queryParams}`);
    if (!response.ok) throw new Error('GBIF API error');
    
    const data = await response.json();
    return data.results?.map((item: any) => ({
      scientificName: item.scientificName || item.species || 'Unknown',
      vernacularName: item.vernacularName,
      decimalLatitude: item.decimalLatitude,
      decimalLongitude: item.decimalLongitude,
      eventDate: item.eventDate,
      depth: item.depth,
      basisOfRecord: item.basisOfRecord || 'Occurrence',
      datasetName: item.datasetName,
      individualCount: item.individualCount || 1,
    })) || [];
  } catch (error) {
    console.error('GBIF fetch error:', error);
    return [];
  }
}

// WoRMS - World Register of Marine Species
export async function fetchWoRMSData(scientificName: string) {
  try {
    const response = await fetch(
      `https://www.marinespecies.org/rest/AphiaRecordsByMatchNames?scientificnames[]=${encodeURIComponent(scientificName)}&marine_only=true`
    );
    if (!response.ok) throw new Error('WoRMS API error');
    
    const data = await response.json();
    if (data && data[0] && data[0][0]) {
      const record = data[0][0];
      return {
        aphiaId: record.AphiaID,
        scientificName: record.scientificname,
        authority: record.authority,
        status: record.status,
        kingdom: record.kingdom,
        phylum: record.phylum,
        class: record.class,
        order: record.order,
        family: record.family,
        genus: record.genus,
        isMarine: record.isMarine,
        isBrackish: record.isBrackish,
      };
    }
    return null;
  } catch (error) {
    console.error('WoRMS fetch error:', error);
    return null;
  }
}

// Fetch marine stations from OBIS for Indian Ocean region
export async function fetchMarineStations(limit: number = 50): Promise<MarineStation[]> {
  try {
    // Indian Ocean bounding box (approximate)
    const geometry = 'POLYGON((68 5, 68 25, 90 25, 90 5, 68 5))';
    
    const occurrences = await fetchOBISData({ geometry, limit });
    const weather = await fetchMarineWeather();
    
    return occurrences
      .filter(occ => occ.decimalLatitude && occ.decimalLongitude)
      .map((occ, index) => ({
        id: `station-${index}`,
        name: occ.datasetName || `Station ${index + 1}`,
        species: occ.vernacularName || occ.scientificName,
        scientificName: occ.scientificName,
        lat: occ.decimalLatitude,
        lng: occ.decimalLongitude,
        abundance: occ.individualCount || 0,
        temperature: weather?.seaSurfaceTemp || undefined,
        depth: occ.depth || undefined,
        date: occ.eventDate,
        location: `${occ.decimalLatitude.toFixed(2)}°N, ${occ.decimalLongitude.toFixed(2)}°E`,
      }));
  } catch (error) {
    console.error('Error fetching marine stations:', error);
    return [];
  }
}

// Fetch biodiversity statistics for a specific location
export async function fetchBiodiversityStats(lat: number = 15.0, lng: number = 75.0) {
  try {
    // Create a bounding box around the location (approximately 2 degrees)
    const bbox = `POLYGON((${lng - 1} ${lat - 1}, ${lng - 1} ${lat + 1}, ${lng + 1} ${lat + 1}, ${lng + 1} ${lat - 1}, ${lng - 1} ${lat - 1}))`;
    
    const [obisData, gbifData] = await Promise.all([
      fetchOBISData({ geometry: bbox, limit: 100 }),
      fetchGBIFSpecies({ geometry: bbox, limit: 100 }),
    ]);

    const uniqueSpecies = new Set([
      ...obisData.map(d => d.scientificName),
      ...gbifData.map(d => d.scientificName),
    ]);

    return {
      totalRecords: obisData.length + gbifData.length,
      uniqueSpecies: uniqueSpecies.size,
      obisRecords: obisData.length,
      gbifRecords: gbifData.length,
      recentObservations: obisData.slice(0, 10),
    };
  } catch (error) {
    console.error('Biodiversity stats error:', error);
    return null;
  }
}

// Real-time ocean data for analytics
export async function fetchOceanAnalytics(locations: { lat: number; lng: number }[]) {
  try {
    const weatherPromises = locations.map(loc => fetchMarineWeather(loc.lat, loc.lng));
    const results = await Promise.all(weatherPromises);
    
    return results.filter(Boolean).map((weather, index) => ({
      location: locations[index],
      ...weather,
    }));
  } catch (error) {
    console.error('Ocean analytics error:', error);
    return [];
  }
}

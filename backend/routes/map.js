import express from 'express';
import { fetchMarineWeather, fetchOBISData, fetchVesselPositions, fetchGBIFData } from '../utils/apiFetcher.js';
import { getFromCache, setInCache } from '../utils/cache.js';

const router = express.Router();

// Indian Ocean geometry for queries
const INDIAN_OCEAN_GEOMETRY = 'POLYGON((68 5, 100 5, 100 25, 68 25, 68 5))';

// Real Marine Protected Areas in India
const PROTECTED_AREAS = [
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[72.7, 18.9], [73.0, 18.9], [73.0, 19.2], [72.7, 19.2], [72.7, 18.9]]]
    },
    properties: { id: 'MPA001', name: 'Malvan Marine Sanctuary', type: 'mpa', area: 29.12, established: 1987 }
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[79.75, 11.35], [79.95, 11.35], [79.95, 11.55], [79.75, 11.55], [79.75, 11.35]]]
    },
    properties: { id: 'MPA002', name: 'Pichavaram Mangroves', type: 'mpa', area: 11.37, established: 1989 }
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[92.5, 11.4], [93.0, 11.4], [93.0, 11.9], [92.5, 11.9], [92.5, 11.4]]]
    },
    properties: { id: 'MPA003', name: 'Mahatma Gandhi Marine National Park', type: 'national_park', area: 281.5, established: 1983 }
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[78.0, 8.7], [78.5, 8.7], [78.5, 9.2], [78.0, 9.2], [78.0, 8.7]]]
    },
    properties: { id: 'MPA004', name: 'Gulf of Mannar Marine National Park', type: 'biosphere', area: 560, established: 1986 }
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[93.7, 6.5], [94.0, 6.5], [94.0, 7.0], [93.7, 7.0], [93.7, 6.5]]]
    },
    properties: { id: 'MPA005', name: 'Rani Jhansi Marine National Park', type: 'national_park', area: 256.14, established: 1996 }
  },
  {
    type: 'Feature',
    geometry: {
      type: 'Polygon',
      coordinates: [[[88.0, 21.5], [89.5, 21.5], [89.5, 22.5], [88.0, 22.5], [88.0, 21.5]]]
    },
    properties: { id: 'MPA006', name: 'Sundarbans National Park', type: 'biosphere', area: 1330.12, established: 1984 }
  }
];

// Monitoring stations
const MONITORING_STATIONS = [
  { id: 'S01', lat: 19.076, lng: 72.877, name: 'Mumbai Offshore', status: 'active' },
  { id: 'S02', lat: 13.082, lng: 80.270, name: 'Chennai Coast', status: 'active' },
  { id: 'S03', lat: 9.931, lng: 76.267, name: 'Kochi Port', status: 'active' },
  { id: 'S04', lat: 11.667, lng: 92.735, name: 'Port Blair', status: 'active' },
  { id: 'S05', lat: 15.491, lng: 73.818, name: 'Goa Coast', status: 'active' },
  { id: 'S06', lat: 17.686, lng: 83.218, name: 'Vizag Offshore', status: 'active' },
  { id: 'S07', lat: 10.569, lng: 72.637, name: 'Lakshadweep', status: 'active' },
  { id: 'S08', lat: 21.170, lng: 72.831, name: 'Gujarat Coast', status: 'active' },
  { id: 'S09', lat: 21.944, lng: 89.183, name: 'Sundarbans', status: 'active' },
  { id: 'S10', lat: 8.073, lng: 77.550, name: 'Kanyakumari', status: 'active' }
];

// @route   GET /api/v1/map-data
// @desc    Get combined GeoJSON data with real species and marine data
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { layers } = req.query;

    const cacheKey = `map_data_${layers || 'all'}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch real species occurrences from OBIS
    const obisData = await fetchOBISData(null, null, INDIAN_OCEAN_GEOMETRY);
    
    // Convert OBIS occurrences to GeoJSON features
    const speciesMarkers = (obisData?.results || [])
      .filter(r => r.decimalLatitude && r.decimalLongitude)
      .slice(0, 100)
      .map((record, index) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [record.decimalLongitude, record.decimalLatitude]
        },
        properties: {
          id: record.id || index,
          species: record.scientificName,
          commonName: record.vernacularName || null,
          family: record.family || 'Unknown',
          order: record.order || 'Unknown',
          phylum: record.phylum || 'Unknown',
          depth: record.depth || null,
          date: record.eventDate,
          datasetName: record.datasetName,
          source: 'obis'
        }
      }));

    // Fetch real marine conditions for stations
    const stationsWithData = await Promise.all(
      MONITORING_STATIONS.map(async (station) => {
        try {
          const marineData = await fetchMarineWeather(station.lat, station.lng);
          return {
            ...station,
            data: {
              seaSurfaceTemp: marineData?.hourly?.sea_surface_temperature?.[0] || null,
              waveHeight: marineData?.current?.wave_height || null,
              currentVelocity: marineData?.current?.ocean_current_velocity || null,
              currentDirection: marineData?.current?.ocean_current_direction || null
            }
          };
        } catch {
          return { ...station, data: null };
        }
      })
    );

    // Generate temperature grid from real data
    const temperatureZones = [];
    const gridPoints = [];
    for (let lat = 8; lat <= 22; lat += 2) {
      for (let lng = 68; lng <= 92; lng += 2) {
        gridPoints.push({ lat, lng });
      }
    }

    const tempData = await Promise.all(
      gridPoints.slice(0, 20).map(async (point) => {
        try {
          const marine = await fetchMarineWeather(point.lat, point.lng);
          return {
            lat: point.lat,
            lng: point.lng,
            temp: marine?.hourly?.sea_surface_temperature?.[0] || null
          };
        } catch {
          return { lat: point.lat, lng: point.lng, temp: null };
        }
      })
    );

    temperatureZones.push(...tempData.filter(t => t.temp !== null));

    const mapData = {
      speciesMarkers: {
        type: 'FeatureCollection',
        features: speciesMarkers
      },
      protectedAreas: {
        type: 'FeatureCollection',
        features: PROTECTED_AREAS
      },
      stations: stationsWithData,
      temperatureZones,
      stats: {
        activeStations: stationsWithData.filter(s => s.status === 'active').length,
        totalSpeciesRecords: obisData?.total || 0,
        speciesDisplayed: speciesMarkers.length,
        protectedAreaCount: PROTECTED_AREAS.length,
        sources: ['obis', 'open-meteo-marine'],
        lastUpdate: new Date().toISOString()
      }
    };

    setInCache(cacheKey, mapData, 120);

    res.json({
      success: true,
      data: mapData
    });
  } catch (error) {
    console.error('Map data fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/map-data/vessels
// @desc    Get vessel positions for live tracking
// @access  Public
router.get('/vessels', async (req, res, next) => {
  try {
    const { bounds } = req.query;

    const vessels = await fetchVesselPositions(bounds);

    res.json({
      success: true,
      data: vessels.map(v => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [v.lng, v.lat]
        },
        properties: {
          id: v.id,
          name: v.name,
          mmsi: v.mmsi,
          type: v.type,
          flag: v.flag,
          speed: v.speed,
          heading: v.heading,
          status: v.status,
          destination: v.destination
        }
      })),
      meta: {
        total: vessels.length,
        source: 'shipping-lanes-model',
        fetchedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/map-data/currents
// @desc    Get real ocean current vectors
// @access  Public
router.get('/currents', async (req, res, next) => {
  try {
    const cacheKey = 'map_currents';
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch real current data for grid points
    const gridPoints = [];
    for (let lat = 6; lat <= 24; lat += 3) {
      for (let lng = 66; lng <= 94; lng += 3) {
        gridPoints.push({ lat, lng });
      }
    }

    const currentsData = await Promise.all(
      gridPoints.map(async (point) => {
        try {
          const marine = await fetchMarineWeather(point.lat, point.lng);
          const velocity = marine?.current?.ocean_current_velocity || 0;
          const direction = marine?.current?.ocean_current_direction || 0;
          
          // Convert direction and velocity to u,v components
          const dirRad = (direction * Math.PI) / 180;
          const u = velocity * Math.sin(dirRad);
          const v = velocity * Math.cos(dirRad);

          return {
            lat: point.lat,
            lng: point.lng,
            u,
            v,
            speed: velocity,
            direction
          };
        } catch {
          return null;
        }
      })
    );

    const validCurrents = currentsData.filter(c => c !== null);
    setInCache(cacheKey, validCurrents, 300);

    res.json({
      success: true,
      data: validCurrents,
      source: 'open-meteo-marine',
      fetchedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/map-data/species-locations
// @desc    Get species occurrence locations from GBIF
// @access  Public
router.get('/species-locations', async (req, res, next) => {
  try {
    const { species, limit = 50 } = req.query;

    const cacheKey = `species_locations_${species || 'all'}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const gbifData = await fetchGBIFData(species, 'IN');

    const locations = (gbifData?.results || [])
      .filter(r => r.decimalLatitude && r.decimalLongitude)
      .slice(0, parseInt(limit))
      .map(r => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [r.decimalLongitude, r.decimalLatitude]
        },
        properties: {
          species: r.species || r.scientificName,
          family: r.family,
          date: r.eventDate,
          locality: r.locality,
          basisOfRecord: r.basisOfRecord
        }
      }));

    const response = {
      type: 'FeatureCollection',
      features: locations,
      total: gbifData?.count || 0,
      source: 'gbif',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, response, 300);

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    next(error);
  }
});

export default router;

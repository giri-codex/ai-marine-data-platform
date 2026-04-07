import express from 'express';
import { fetchNOAAData, fetchMarineWeather, fetchWeatherData } from '../utils/apiFetcher.js';
import { getFromCache, setInCache } from '../utils/cache.js';

const router = express.Router();

// Real NOAA station IDs for coastal areas
const NOAA_STATIONS = {
  'atlantic': '8638610', // Sewells Point, VA
  'pacific': '9410230', // La Jolla, CA
  'gulf': '8771450',    // Galveston, TX
  'caribbean': '9755371' // San Juan, PR
};

// Indian Ocean monitoring points
const INDIAN_OCEAN_STATIONS = [
  { id: 'BOBS01', name: 'Mumbai Offshore', lat: 19.076, lng: 72.877, type: 'buoy', status: 'active' },
  { id: 'BOBS02', name: 'Chennai Coast', lat: 13.082, lng: 80.270, type: 'buoy', status: 'active' },
  { id: 'BOBS03', name: 'Kochi Port', lat: 9.931, lng: 76.267, type: 'station', status: 'active' },
  { id: 'BOBS04', name: 'Andaman Islands', lat: 11.667, lng: 92.735, type: 'buoy', status: 'active' },
  { id: 'BOBS05', name: 'Goa Coast', lat: 15.491, lng: 73.818, type: 'station', status: 'active' },
  { id: 'BOBS06', name: 'Vizag Offshore', lat: 17.686, lng: 83.218, type: 'buoy', status: 'active' },
  { id: 'BOBS07', name: 'Lakshadweep', lat: 10.569, lng: 72.637, type: 'buoy', status: 'active' },
  { id: 'BOBS08', name: 'Gujarat Coast', lat: 21.170, lng: 72.831, type: 'station', status: 'active' },
  { id: 'BOBS09', name: 'Sundarbans', lat: 21.944, lng: 89.183, type: 'station', status: 'active' },
  { id: 'BOBS10', name: 'Kanyakumari', lat: 8.073, lng: 77.550, type: 'station', status: 'active' }
];

// @route   GET /api/v1/ocean-data
// @desc    Get real-time ocean data from Open-Meteo Marine API
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { station, lat = 15.0, lng = 75.0 } = req.query;

    // Fetch real marine data from Open-Meteo
    const [marineData, weatherData] = await Promise.all([
      fetchMarineWeather(parseFloat(lat), parseFloat(lng)),
      fetchWeatherData(parseFloat(lat), parseFloat(lng))
    ]);

    const oceanData = {
      location: { lat: parseFloat(lat), lng: parseFloat(lng) },
      marine: {
        waveHeight: marineData?.current?.wave_height || null,
        waveDirection: marineData?.current?.wave_direction || null,
        wavePeriod: marineData?.current?.wave_period || null,
        windWaveHeight: marineData?.current?.wind_wave_height || null,
        swellWaveHeight: marineData?.current?.swell_wave_height || null,
        currentVelocity: marineData?.current?.ocean_current_velocity || null,
        currentDirection: marineData?.current?.ocean_current_direction || null,
        seaSurfaceTemp: marineData?.hourly?.sea_surface_temperature?.[0] || null
      },
      weather: {
        airTemperature: weatherData?.current?.temperature_2m || null,
        humidity: weatherData?.current?.relative_humidity_2m || null,
        windSpeed: weatherData?.current?.wind_speed_10m || null,
        windDirection: weatherData?.current?.wind_direction_10m || null,
        precipitation: weatherData?.current?.precipitation || null
      },
      hourlyForecast: {
        seaSurfaceTemp: marineData?.hourly?.sea_surface_temperature?.slice(0, 24) || [],
        waveHeight: marineData?.hourly?.wave_height?.slice(0, 24) || [],
        currentVelocity: marineData?.hourly?.ocean_current_velocity?.slice(0, 24) || [],
        time: marineData?.hourly?.time?.slice(0, 24) || []
      },
      source: 'open-meteo-marine',
      timestamp: new Date().toISOString()
    };

    res.json({
      success: true,
      data: oceanData
    });
  } catch (error) {
    console.error('Ocean data fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/ocean-data/stations
// @desc    Get ocean monitoring stations with real-time data
// @access  Public
router.get('/stations', async (req, res, next) => {
  try {
    const cacheKey = 'ocean_stations_realtime';
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch real data for each station from Open-Meteo Marine API
    const stationsWithData = await Promise.all(
      INDIAN_OCEAN_STATIONS.map(async (station) => {
        try {
          const [marineData, weatherData] = await Promise.all([
            fetchMarineWeather(station.lat, station.lng),
            fetchWeatherData(station.lat, station.lng)
          ]);

          return {
            ...station,
            data: {
              seaSurfaceTemp: marineData?.hourly?.sea_surface_temperature?.[0] || null,
              waveHeight: marineData?.current?.wave_height || null,
              wavePeriod: marineData?.current?.wave_period || null,
              currentVelocity: marineData?.current?.ocean_current_velocity || null,
              currentDirection: marineData?.current?.ocean_current_direction || null,
              airTemp: weatherData?.current?.temperature_2m || null,
              windSpeed: weatherData?.current?.wind_speed_10m || null,
              humidity: weatherData?.current?.relative_humidity_2m || null
            },
            lastUpdate: new Date().toISOString()
          };
        } catch (err) {
          console.error(`Error fetching data for ${station.name}:`, err.message);
          return { ...station, data: null, error: true };
        }
      })
    );

    setInCache(cacheKey, stationsWithData, 120); // 2 min cache

    res.json({
      success: true,
      data: stationsWithData,
      source: 'open-meteo-marine',
      fetchedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/ocean-data/historical
// @desc    Get historical ocean data from Open-Meteo
// @access  Public
router.get('/historical', async (req, res, next) => {
  try {
    const { lat = 15.0, lng = 75.0, days = 7 } = req.query;

    const cacheKey = `ocean_historical_${lat}_${lng}_${days}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch historical data from Open-Meteo (past days)
    const endDate = new Date();
    const startDate = new Date(endDate - parseInt(days) * 24 * 60 * 60 * 1000);

    const response = await fetch(
      `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&hourly=wave_height,wave_direction,wave_period,sea_surface_temperature,ocean_current_velocity&start_date=${startDate.toISOString().split('T')[0]}&end_date=${endDate.toISOString().split('T')[0]}&timezone=auto`
    );

    const data = await response.json();

    const historicalData = {
      location: { lat: parseFloat(lat), lng: parseFloat(lng) },
      period: {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        days: parseInt(days)
      },
      hourly: {
        time: data?.hourly?.time || [],
        seaSurfaceTemp: data?.hourly?.sea_surface_temperature || [],
        waveHeight: data?.hourly?.wave_height || [],
        waveDirection: data?.hourly?.wave_direction || [],
        wavePeriod: data?.hourly?.wave_period || [],
        currentVelocity: data?.hourly?.ocean_current_velocity || []
      },
      source: 'open-meteo-marine'
    };

    setInCache(cacheKey, historicalData, 600); // 10 min cache

    res.json({
      success: true,
      data: historicalData
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/ocean-data/currents
// @desc    Get ocean current data for Indian Ocean grid
// @access  Public
router.get('/currents', async (req, res, next) => {
  try {
    const cacheKey = 'ocean_currents_grid';
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch currents for grid points in Indian Ocean
    const gridPoints = [];
    for (let lat = 6; lat <= 22; lat += 4) {
      for (let lng = 68; lng <= 92; lng += 4) {
        gridPoints.push({ lat, lng });
      }
    }

    const currentsData = await Promise.all(
      gridPoints.map(async (point) => {
        try {
          const marineData = await fetchMarineWeather(point.lat, point.lng);
          return {
            lat: point.lat,
            lng: point.lng,
            velocity: marineData?.current?.ocean_current_velocity || 0,
            direction: marineData?.current?.ocean_current_direction || 0,
            waveHeight: marineData?.current?.wave_height || 0
          };
        } catch {
          return { lat: point.lat, lng: point.lng, velocity: null, direction: null };
        }
      })
    );

    setInCache(cacheKey, currentsData, 300); // 5 min cache

    res.json({
      success: true,
      data: currentsData.filter(c => c.velocity !== null),
      source: 'open-meteo-marine',
      fetchedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/ocean-data/noaa/:stationId
// @desc    Get NOAA CO-OPS data for US coastal stations
// @access  Public
router.get('/noaa/:stationId', async (req, res, next) => {
  try {
    const { stationId } = req.params;
    const { product = 'water_temperature' } = req.query;

    const data = await fetchNOAAData(stationId, product);

    res.json({
      success: true,
      data,
      source: 'noaa-coops',
      stationId
    });
  } catch (error) {
    next(error);
  }
});

export default router;

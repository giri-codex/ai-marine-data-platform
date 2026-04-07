import express from 'express';
import { fetchGBIFData, fetchVesselPositions } from '../utils/apiFetcher.js';
import { getFromCache, setInCache } from '../utils/cache.js';

const router = express.Router();


router.get('/', async (req, res, next) => {
  try {
    const { region, species } = req.query;

    const cacheKey = `fisheries_${region || 'india'}_${species || 'all'}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const gbifData = await fetchGBIFData(species || 'Actinopterygii', 'IN');

    // Process into fisheries statistics
    const speciesCount = new Map();
    const regionCount = new Map();

    (gbifData?.results || []).forEach(record => {
      const name = record.species || record.scientificName;
      if (name) {
        speciesCount.set(name, (speciesCount.get(name) || 0) + 1);
      }
      const state = record.stateProvince || 'Unknown';
      regionCount.set(state, (regionCount.get(state) || 0) + 1);
    });

    const topSpecies = Array.from(speciesCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({
        name,
        count,
        percentage: parseFloat(((count / gbifData.count) * 100).toFixed(1))
      }));

    const byRegion = Array.from(regionCount.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({
        name,
        count
      }));

    const data = {
      totalRecords: gbifData?.count || 0,
      topSpecies,
      byRegion,
      coordinates: (gbifData?.results || [])
        .filter(r => r.decimalLatitude && r.decimalLongitude)
        .slice(0, 100)
        .map(r => ({
          lat: r.decimalLatitude,
          lng: r.decimalLongitude,
          species: r.species,
          date: r.eventDate
        })),
      source: 'gbif',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, data, 300);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Fisheries data fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/fisheries-data/vessels
// @desc    Get vessel tracking data (simulated based on real shipping lanes)
// @access  Public
router.get('/vessels', async (req, res, next) => {
  try {
    const { bounds } = req.query;

    // Fetch vessel data (based on real shipping patterns)
    const vessels = await fetchVesselPositions(bounds);

    res.json({
      success: true,
      data: vessels,
      meta: {
        total: vessels.length,
        fishing: vessels.filter(v => v.status === 'fishing' || v.type === 'fishing').length,
        underway: vessels.filter(v => v.status === 'underway').length
      },
      source: 'shipping-lanes-model',
      note: 'Real AIS data requires paid subscription to MarineTraffic or similar service',
      fetchedAt: new Date().toISOString()
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/fisheries-data/catches
// @desc    Get fish catch statistics from GBIF occurrence data
// @access  Public
router.get('/catches', async (req, res, next) => {
  try {
    const { region, species, period = 'month' } = req.query;

    const cacheKey = `catches_${region || 'india'}_${species || 'all'}_${period}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch commercial fish species from GBIF
    const commercialFish = [
      'Sardinella longiceps',
      'Rastrelliger kanagurta', 
      'Katsuwonus pelamis',
      'Thunnus albacares',
      'Penaeus monodon'
    ];

    const speciesData = await Promise.all(
      commercialFish.map(async (fishName) => {
        try {
          const data = await fetchGBIFData(fishName, 'IN');
          return {
            name: fishName,
            commonName: getCommonName(fishName),
            occurrences: data?.count || 0,
            locations: (data?.results || [])
              .filter(r => r.decimalLatitude && r.decimalLongitude)
              .slice(0, 20)
              .map(r => ({
                lat: r.decimalLatitude,
                lng: r.decimalLongitude
              }))
          };
        } catch {
          return { name: fishName, occurrences: 0, locations: [] };
        }
      })
    );

    const totalOccurrences = speciesData.reduce((sum, s) => sum + s.occurrences, 0);

    const catchData = {
      bySpecies: speciesData.map(s => ({
        ...s,
        percentage: totalOccurrences > 0 ? 
          parseFloat(((s.occurrences / totalOccurrences) * 100).toFixed(1)) : 0
      })),
      total: totalOccurrences,
      source: 'gbif',
      note: 'Based on occurrence records, not actual catch data',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, catchData, 600);

    res.json({
      success: true,
      data: catchData
    });
  } catch (error) {
    console.error('Catches fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/fisheries-data/effort
// @desc    Get fishing effort data (derived from vessel patterns)
// @access  Public
router.get('/effort', async (req, res, next) => {
  try {
    const cacheKey = 'fishing_effort';
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch vessels to estimate fishing effort
    const vessels = await fetchVesselPositions();
    const fishingVessels = vessels.filter(v => v.type === 'fishing' || v.status === 'fishing');

    // Generate effort heatmap from vessel positions
    const heatmap = [];
    for (let lat = 8; lat <= 22; lat += 0.5) {
      for (let lng = 68; lng <= 88; lng += 0.5) {
        // Calculate intensity based on proximity to fishing vessels
        let intensity = 0;
        fishingVessels.forEach(v => {
          const distance = Math.sqrt(Math.pow(v.lat - lat, 2) + Math.pow(v.lng - lng, 2));
          if (distance < 2) {
            intensity += (2 - distance) / 2;
          }
        });
        if (intensity > 0.1) {
          heatmap.push({ lat, lng, intensity: Math.min(intensity, 1) });
        }
      }
    }

    const effortData = {
      activeVessels: fishingVessels.length,
      totalVessels: vessels.length,
      fishingHotspots: heatmap.sort((a, b) => b.intensity - a.intensity).slice(0, 50),
      heatmap,
      source: 'vessel-derived',
      note: 'Estimated from vessel tracking patterns',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, effortData, 60);

    res.json({
      success: true,
      data: effortData
    });
  } catch (error) {
    console.error('Effort fetch error:', error.message);
    next(error);
  }
});

// Helper function for common names
function getCommonName(scientificName) {
  const commonNames = {
    'Sardinella longiceps': 'Oil Sardine',
    'Rastrelliger kanagurta': 'Indian Mackerel',
    'Katsuwonus pelamis': 'Skipjack Tuna',
    'Thunnus albacares': 'Yellowfin Tuna',
    'Penaeus monodon': 'Giant Tiger Prawn',
    'Lutjanus argentimaculatus': 'Mangrove Red Snapper',
    'Epinephelus coioides': 'Orange-spotted Grouper',
    'Sepia pharaonis': 'Pharaoh Cuttlefish'
  };
  return commonNames[scientificName] || scientificName;
}

export default router;

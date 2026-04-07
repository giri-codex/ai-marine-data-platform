import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import express from 'express';
import Dataset from '../models/Dataset.js';
import TaxonomyCache from '../models/TaxonomyCache.js';
import  generateMockBiodiversityData  from '../utils/apiFetcher.js';

const router = express.Router();


router.get('/', async (req, res, next) => {
  try {
    const { 
      q, 
      type, // 'species', 'location', 'parameter', 'all'
      dataType, // 'oceanographic', 'fisheries', 'molecular'
      region,
      dateFrom,
      dateTo,
      page = 1, 
      limit = 20 
    } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'Search query must be at least 2 characters'
      });
    }

    const results = {
      species: [],
      datasets: [],
      locations: [],
      parameters: []
    };

    // Search taxonomy cache for species
    if (!type || type === 'all' || type === 'species') {
      const speciesResults = await TaxonomyCache.find({
        $or: [
          { scientificName: { $regex: q, $options: 'i' } },
          { commonName: { $regex: q, $options: 'i' } },
          { family: { $regex: q, $options: 'i' } }
        ]
      }).limit(10);

      results.species = speciesResults.length > 0 ? speciesResults : getMockSpeciesResults(q);
    }

    // Search datasets
    if (!type || type === 'all' || type === 'dataset') {
      const datasetQuery = {
        $or: [
          { name: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { 'location.name': { $regex: q, $options: 'i' } }
        ]
      };

      if (dataType) datasetQuery.type = dataType;

      results.datasets = await Dataset.find(datasetQuery)
        .populate('userId', 'name')
        .limit(10);
    }

    // Mock location results
    if (!type || type === 'all' || type === 'location') {
      results.locations = getMockLocationResults(q);
    }

    // Mock parameter results
    if (!type || type === 'all' || type === 'parameter') {
      results.parameters = getMockParameterResults(q);
    }

    const totalResults = 
      results.species.length + 
      results.datasets.length + 
      results.locations.length + 
      results.parameters.length;

    res.json({
      success: true,
      data: results,
      meta: {
        query: q,
        totalResults,
        breakdown: {
          species: results.species.length,
          datasets: results.datasets.length,
          locations: results.locations.length,
          parameters: results.parameters.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/search/autocomplete
// @desc    Autocomplete suggestions
// @access  Public
router.get('/autocomplete', async (req, res, next) => {
  try {
    const { q, type = 'all' } = req.query;

    if (!q || q.length < 1) {
      return res.json({ success: true, data: [] });
    }

    const suggestions = [];

    // Species suggestions
    if (type === 'all' || type === 'species') {
      const speciesSuggestions = [
        'Sardinella longiceps',
        'Rastrelliger kanagurta',
        'Katsuwonus pelamis',
        'Thunnus albacares',
        'Lutjanus argentimaculatus',
        'Epinephelus coioides',
        'Penaeus monodon',
        'Sepia pharaonis'
      ].filter(s => s.toLowerCase().includes(q.toLowerCase()))
       .map(s => ({ type: 'species', value: s }));
      
      suggestions.push(...speciesSuggestions);
    }

    // Location suggestions
    if (type === 'all' || type === 'location') {
      const locationSuggestions = [
        'Mumbai Coast',
        'Chennai Coast',
        'Kochi Waters',
        'Goa Coast',
        'Arabian Sea',
        'Bay of Bengal',
        'Andaman Islands',
        'Lakshadweep',
        'Gujarat Coast',
        'Sundarbans'
      ].filter(s => s.toLowerCase().includes(q.toLowerCase()))
       .map(s => ({ type: 'location', value: s }));
      
      suggestions.push(...locationSuggestions);
    }

    // Parameter suggestions
    if (type === 'all' || type === 'parameter') {
      const paramSuggestions = [
        'temperature',
        'salinity',
        'pH',
        'oxygen',
        'chlorophyll',
        'turbidity',
        'depth',
        'nutrients',
        'biomass'
      ].filter(s => s.toLowerCase().includes(q.toLowerCase()))
       .map(s => ({ type: 'parameter', value: s }));
      
      suggestions.push(...paramSuggestions);
    }

    res.json({
      success: true,
      data: suggestions.slice(0, 10)
    });
  } catch (error) {
    next(error);
  }
});

// Helper functions for mock data
function getMockSpeciesResults(query) {
  const allSpecies = [
    { scientificName: 'Sardinella longiceps', commonName: 'Oil Sardine', family: 'Clupeidae', iucnStatus: 'LC' },
    { scientificName: 'Rastrelliger kanagurta', commonName: 'Indian Mackerel', family: 'Scombridae', iucnStatus: 'LC' },
    { scientificName: 'Katsuwonus pelamis', commonName: 'Skipjack Tuna', family: 'Scombridae', iucnStatus: 'LC' },
    { scientificName: 'Thunnus albacares', commonName: 'Yellowfin Tuna', family: 'Scombridae', iucnStatus: 'NT' },
    { scientificName: 'Lutjanus argentimaculatus', commonName: 'Mangrove Red Snapper', family: 'Lutjanidae', iucnStatus: 'LC' }
  ];

  return allSpecies.filter(s => 
    s.scientificName.toLowerCase().includes(query.toLowerCase()) ||
    s.commonName.toLowerCase().includes(query.toLowerCase()) ||
    s.family.toLowerCase().includes(query.toLowerCase())
  );
}

function getMockLocationResults(query) {
  const locations = [
    { name: 'Mumbai Coast', lat: 19.076, lng: 72.877, region: 'Arabian Sea' },
    { name: 'Chennai Coast', lat: 13.082, lng: 80.270, region: 'Bay of Bengal' },
    { name: 'Kochi Waters', lat: 9.931, lng: 76.267, region: 'Arabian Sea' },
    { name: 'Goa Coast', lat: 15.491, lng: 73.818, region: 'Arabian Sea' },
    { name: 'Andaman Islands', lat: 11.667, lng: 92.735, region: 'Andaman Sea' }
  ];

  return locations.filter(l => 
    l.name.toLowerCase().includes(query.toLowerCase()) ||
    l.region.toLowerCase().includes(query.toLowerCase())
  );
}

function getMockParameterResults(query) {
  const parameters = [
    { name: 'Temperature', unit: '°C', range: '20-32', type: 'oceanographic' },
    { name: 'Salinity', unit: 'PSU', range: '30-38', type: 'oceanographic' },
    { name: 'pH', unit: '', range: '7.5-8.5', type: 'oceanographic' },
    { name: 'Dissolved Oxygen', unit: 'mg/L', range: '4-9', type: 'oceanographic' },
    { name: 'Chlorophyll', unit: 'mg/m³', range: '0-5', type: 'biological' }
  ];

  return parameters.filter(p => 
    p.name.toLowerCase().includes(query.toLowerCase())
  );
}

export default router;

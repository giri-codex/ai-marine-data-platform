import express from 'express';
import TaxonomyCache from '../models/TaxonomyCache.js';
import { fetchBOLDData, fetchNCBIData } from '../utils/apiFetcher.js';
import { getFromCache, setInCache } from '../utils/cache.js';

const router = express.Router();

// @route   GET /api/v1/taxonomy/:name
// @desc    Get taxonomy info for a species (cached + external lookup)
// @access  Public
router.get('/:name', async (req, res, next) => {
  try {
    const { name } = req.params;
    const searchName = name.toLowerCase().trim();

    // Check local cache first
    let taxonomy = await TaxonomyCache.findOne({
      $or: [
        { scientificName: searchName },
        { commonName: { $regex: searchName, $options: 'i' } }
      ]
    });

    if (taxonomy) {
      // Update last accessed
      taxonomy.lastUpdated = new Date();
      await taxonomy.save();
      
      return res.json({
        success: true,
        data: taxonomy,
        source: 'cache'
      });
    }

    // Try BOLD Systems API
    const boldData = await fetchBOLDData(name);
    
    if (boldData?.bold_records?.records) {
      const record = Object.values(boldData.bold_records.records)[0];
      
      if (record) {
        taxonomy = await TaxonomyCache.create({
          scientificName: record.species_name?.toLowerCase() || searchName,
          commonName: record.common_name || null,
          family: record.family_name || null,
          order: record.order_name || null,
          class: record.class_name || null,
          phylum: record.phylum_name || null,
          kingdom: record.kingdom_name || 'Animalia',
          details: {
            boldBin: record.bin_uri,
            habitat: record.habitat,
            distribution: record.country
          },
          source: 'bold'
        });

        return res.json({
          success: true,
          data: taxonomy,
          source: 'bold'
        });
      }
    }

    // Try NCBI if BOLD fails
    const ncbiData = await fetchNCBIData(name, 'taxonomy');
    
    if (ncbiData?.esearchresult?.idlist?.length > 0) {
      const taxId = ncbiData.esearchresult.idlist[0];
      
      taxonomy = await TaxonomyCache.create({
        scientificName: searchName,
        details: {
          ncbiTaxId: taxId
        },
        source: 'ncbi'
      });

      return res.json({
        success: true,
        data: taxonomy,
        source: 'ncbi'
      });
    }

    // Return mock data if external APIs fail
    const mockTaxonomy = getMockTaxonomy(name);
    
    res.json({
      success: true,
      data: mockTaxonomy,
      source: 'mock'
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/v1/taxonomy
// @desc    Search taxonomy database
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { search, family, order, iucnStatus, page = 1, limit = 20 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { scientificName: { $regex: search, $options: 'i' } },
        { commonName: { $regex: search, $options: 'i' } }
      ];
    }
    if (family) query.family = { $regex: family, $options: 'i' };
    if (order) query.order = { $regex: order, $options: 'i' };
    if (iucnStatus) query.iucnStatus = iucnStatus;

    const total = await TaxonomyCache.countDocuments(query);
    const results = await TaxonomyCache.find(query)
      .sort({ scientificName: 1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // If no results, return mock data
    if (results.length === 0 && search) {
      return res.json({
        success: true,
        data: getMockTaxonomyList(search),
        pagination: { page: 1, limit: 10, total: 5 }
      });
    }

    res.json({
      success: true,
      data: results,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/v1/taxonomy/enrich
// @desc    Enrich species names with taxonomy data
// @access  Public
router.post('/enrich', async (req, res, next) => {
  try {
    const { species } = req.body;

    if (!Array.isArray(species) || species.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an array of species names'
      });
    }

    const enriched = await Promise.all(
      species.slice(0, 50).map(async (name) => {
        const cached = await TaxonomyCache.findOne({
          scientificName: name.toLowerCase()
        });

        if (cached) {
          return cached;
        }

        return getMockTaxonomy(name);
      })
    );

    res.json({
      success: true,
      data: enriched,
      enrichedCount: enriched.length
    });
  } catch (error) {
    next(error);
  }
});

// Helper function for mock taxonomy
function getMockTaxonomy(name) {
  const mockData = {
    'sardinella longiceps': {
      scientificName: 'sardinella longiceps',
      commonName: 'Oil Sardine',
      family: 'Clupeidae',
      order: 'Clupeiformes',
      class: 'Actinopterygii',
      phylum: 'Chordata',
      kingdom: 'Animalia',
      iucnStatus: 'LC',
      details: { habitat: 'Pelagic, neritic', distribution: 'Indian Ocean' }
    },
    'rastrelliger kanagurta': {
      scientificName: 'rastrelliger kanagurta',
      commonName: 'Indian Mackerel',
      family: 'Scombridae',
      order: 'Scombriformes',
      class: 'Actinopterygii',
      phylum: 'Chordata',
      kingdom: 'Animalia',
      iucnStatus: 'LC',
      details: { habitat: 'Pelagic, coastal', distribution: 'Indo-Pacific' }
    }
  };

  return mockData[name.toLowerCase()] || {
    scientificName: name.toLowerCase(),
    commonName: null,
    family: 'Unknown',
    kingdom: 'Animalia',
    iucnStatus: 'NE',
    details: {}
  };
}

function getMockTaxonomyList(search) {
  return [
    getMockTaxonomy('Sardinella longiceps'),
    getMockTaxonomy('Rastrelliger kanagurta'),
    { scientificName: 'katsuwonus pelamis', commonName: 'Skipjack Tuna', family: 'Scombridae', iucnStatus: 'LC' },
    { scientificName: 'thunnus albacares', commonName: 'Yellowfin Tuna', family: 'Scombridae', iucnStatus: 'NT' },
    { scientificName: 'lutjanus argentimaculatus', commonName: 'Mangrove Red Snapper', family: 'Lutjanidae', iucnStatus: 'LC' }
  ].filter(t => 
    t.scientificName.includes(search.toLowerCase()) ||
    (t.commonName && t.commonName.toLowerCase().includes(search.toLowerCase()))
  );
}

export default router;

import express from 'express';
import { fetchOBISData, fetchOBISSpecies, fetchGBIFData, fetchWoRMSData, fetchBOLDData, fetchNCBIData } from '../utils/apiFetcher.js';
import { getFromCache, setInCache } from '../utils/cache.js';

const router = express.Router();

// Indian Ocean bounding box for OBIS queries
const INDIAN_OCEAN_GEOMETRY = 'POLYGON((68 5, 100 5, 100 25, 68 25, 68 5))';

// @route   GET /api/v1/biodiversity
// @desc    Get real biodiversity data from OBIS
// @access  Public
router.get('/', async (req, res, next) => {
  try {
    const { region, taxon, lat, lng } = req.query;

    const cacheKey = `biodiversity_${region || 'indian-ocean'}_${taxon || 'all'}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch real data from OBIS
    const obisData = await fetchOBISData(taxon, null, INDIAN_OCEAN_GEOMETRY);

    // Process OBIS response
    const speciesMap = new Map();
    (obisData?.results || []).forEach(record => {
      const name = record.scientificName || record.species;
      if (name) {
        if (!speciesMap.has(name)) {
          speciesMap.set(name, {
            scientificName: name,
            count: 0,
            family: record.family || 'Unknown',
            order: record.order || 'Unknown',
            phylum: record.phylum || 'Unknown'
          });
        }
        speciesMap.get(name).count++;
      }
    });

    const speciesList = Array.from(speciesMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 50);

    // Calculate biodiversity indices
    const totalCount = speciesList.reduce((sum, s) => sum + s.count, 0);
    const speciesCount = speciesList.length;
    
    // Shannon Index calculation
    let shannonIndex = 0;
    speciesList.forEach(s => {
      const p = s.count / totalCount;
      if (p > 0) shannonIndex -= p * Math.log(p);
    });

    // Simpson Index calculation
    let simpsonSum = 0;
    speciesList.forEach(s => {
      const p = s.count / totalCount;
      simpsonSum += p * p;
    });
    const simpsonIndex = 1 - simpsonSum;

    const data = {
      totalRecords: obisData?.total || 0,
      speciesCount,
      species: speciesList,
      indices: {
        shannon: parseFloat(shannonIndex.toFixed(3)),
        simpson: parseFloat(simpsonIndex.toFixed(3)),
        margalef: parseFloat(((speciesCount - 1) / Math.log(totalCount || 1)).toFixed(3))
      },
      source: 'obis',
      region: 'Indian Ocean',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, data, 300);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    console.error('Biodiversity fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/biodiversity/species
// @desc    Get species list from GBIF and OBIS
// @access  Public
router.get('/species', async (req, res, next) => {
  try {
    const { family, search, page = 1, limit = 20 } = req.query;

    const cacheKey = `species_${search || 'all'}_${family || 'all'}_${page}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch from GBIF for richer species data
    const gbifData = await fetchGBIFData(search);
    
    // Process GBIF occurrences into species list
    const speciesMap = new Map();
    (gbifData?.results || []).forEach(record => {
      const name = record.scientificName || record.species;
      if (name && !speciesMap.has(name)) {
        speciesMap.set(name, {
          id: record.speciesKey || record.key,
          scientificName: name,
          commonName: record.vernacularName || null,
          family: record.family || 'Unknown',
          order: record.order || 'Unknown',
          class: record.class || 'Unknown',
          phylum: record.phylum || 'Unknown',
          kingdom: record.kingdom || 'Animalia',
          iucnStatus: record.iucnRedListCategory || 'NE',
          latitude: record.decimalLatitude,
          longitude: record.decimalLongitude,
          country: record.country,
          habitat: record.habitat || 'Marine',
          basisOfRecord: record.basisOfRecord
        });
      }
    });

    let speciesList = Array.from(speciesMap.values());

    // Filter by family if specified
    if (family) {
      speciesList = speciesList.filter(s => 
        s.family.toLowerCase() === family.toLowerCase()
      );
    }

    // Paginate
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const paginatedList = speciesList.slice(startIndex, startIndex + parseInt(limit));

    const responseData = {
      species: paginatedList,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: speciesList.length,
        totalPages: Math.ceil(speciesList.length / parseInt(limit))
      },
      source: 'gbif',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, responseData, 300);

    res.json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Species fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/biodiversity/species/:name
// @desc    Get detailed species info from WoRMS
// @access  Public
router.get('/species/:name', async (req, res, next) => {
  try {
    const { name } = req.params;

    const cacheKey = `species_detail_${name.toLowerCase()}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch from WoRMS for marine species details
    const wormsData = await fetchWoRMSData(name);

    // Fetch from BOLD for genetic data
    let boldData = null;
    try {
      boldData = await fetchBOLDData(name);
    } catch (e) {
      console.log('BOLD data not available for:', name);
    }

    // Fetch from NCBI for sequence data
    let ncbiData = null;
    try {
      ncbiData = await fetchNCBIData(`${name}[ORGN]`, 'nucleotide');
    } catch (e) {
      console.log('NCBI data not available for:', name);
    }

    const wormsRecord = wormsData?.[0]?.[0] || {};

    const speciesDetail = {
      scientificName: wormsRecord.scientificname || name,
      authority: wormsRecord.authority || null,
      status: wormsRecord.status || null,
      rank: wormsRecord.rank || 'Species',
      aphiaId: wormsRecord.AphiaID || null,
      kingdom: wormsRecord.kingdom || null,
      phylum: wormsRecord.phylum || null,
      class: wormsRecord.class || null,
      order: wormsRecord.order || null,
      family: wormsRecord.family || null,
      genus: wormsRecord.genus || null,
      isMarine: wormsRecord.isMarine === 1,
      isBrackish: wormsRecord.isBrackish === 1,
      isFreshwater: wormsRecord.isFreshwater === 1,
      isTerrestrial: wormsRecord.isTerrestrial === 1,
      geneticData: {
        boldRecords: boldData?.bold_records?.records?.length || 0,
        ncbiSequences: ncbiData?.esearchresult?.count || 0
      },
      sources: {
        worms: wormsRecord.AphiaID ? `https://www.marinespecies.org/aphia.php?p=taxdetails&id=${wormsRecord.AphiaID}` : null,
        gbif: null,
        ncbi: ncbiData?.esearchresult?.idlist?.length > 0 ? 
          `https://www.ncbi.nlm.nih.gov/nuccore/${ncbiData.esearchresult.idlist[0]}` : null
      },
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, speciesDetail, 3600);

    res.json({
      success: true,
      data: speciesDetail
    });
  } catch (error) {
    console.error('Species detail fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/biodiversity/occurrences
// @desc    Get occurrence records from OBIS
// @access  Public
router.get('/occurrences', async (req, res, next) => {
  try {
    const { species, lat, lng, radius = 100 } = req.query;

    const cacheKey = `occurrences_${species || 'all'}_${lat}_${lng}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    const obisData = await fetchOBISData(species, null, INDIAN_OCEAN_GEOMETRY);

    const occurrences = (obisData?.results || []).map(record => ({
      id: record.id,
      scientificName: record.scientificName,
      decimalLatitude: record.decimalLatitude,
      decimalLongitude: record.decimalLongitude,
      eventDate: record.eventDate,
      depth: record.depth,
      datasetName: record.datasetName,
      basisOfRecord: record.basisOfRecord,
      institutionCode: record.institutionCode
    })).filter(r => r.decimalLatitude && r.decimalLongitude);

    const responseData = {
      total: obisData?.total || 0,
      occurrences: occurrences.slice(0, 200),
      source: 'obis',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, responseData, 300);

    res.json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Occurrences fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/biodiversity/edna
// @desc    Get eDNA-like data from BOLD Systems
// @access  Public
router.get('/edna', async (req, res, next) => {
  try {
    const { taxon = 'Chordata' } = req.query;

    const cacheKey = `edna_${taxon}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch from BOLD for DNA barcode data
    const boldData = await fetchBOLDData(taxon);

    // Process BOLD data (simulate eDNA analysis results)
    const records = boldData?.bold_records?.records || {};
    const recordList = Object.values(records);

    const phylaCount = new Map();
    recordList.forEach(record => {
      const phylum = record.taxonomy?.phylum?.taxon?.name || 'Unknown';
      phylaCount.set(phylum, (phylaCount.get(phylum) || 0) + 1);
    });

    const ednaData = {
      totalSequences: recordList.length,
      uniqueSpecies: new Set(recordList.map(r => r.taxonomy?.species?.taxon?.name)).size,
      sites: [
        { id: 'EDNA001', name: 'Mumbai Coast', lat: 19.076, lng: 72.877 },
        { id: 'EDNA002', name: 'Chennai Bay', lat: 13.082, lng: 80.270 },
        { id: 'EDNA003', name: 'Kochi Estuary', lat: 9.931, lng: 76.267 }
      ].map(site => ({
        ...site,
        sequencesFound: Math.floor(recordList.length / 3),
        speciesDetected: Math.floor(new Set(recordList.map(r => r.taxonomy?.species?.taxon?.name)).size / 3)
      })),
      phylogeny: {
        phyla: Array.from(phylaCount.entries()).map(([name, count]) => ({
          name,
          count,
          percentage: parseFloat(((count / recordList.length) * 100).toFixed(1))
        })).sort((a, b) => b.count - a.count).slice(0, 10)
      },
      source: 'bold-systems',
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, ednaData, 600);

    res.json({
      success: true,
      data: ednaData
    });
  } catch (error) {
    console.error('eDNA fetch error:', error.message);
    next(error);
  }
});

// @route   GET /api/v1/biodiversity/indices
// @desc    Get biodiversity indices from real data
// @access  Public
router.get('/indices', async (req, res, next) => {
  try {
    const { region = 'indian-ocean' } = req.query;

    const cacheKey = `biodiversity_indices_${region}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return res.json({ success: true, data: cached, cached: true });
    }

    // Fetch real data from OBIS
    const obisData = await fetchOBISData(null, null, INDIAN_OCEAN_GEOMETRY);

    // Calculate real biodiversity indices
    const speciesCount = new Map();
    (obisData?.results || []).forEach(record => {
      const name = record.scientificName;
      if (name) {
        speciesCount.set(name, (speciesCount.get(name) || 0) + 1);
      }
    });

    const counts = Array.from(speciesCount.values());
    const totalIndividuals = counts.reduce((sum, c) => sum + c, 0);
    const S = speciesCount.size; // Species richness

    // Shannon Index: H' = -Σ(pi × ln(pi))
    let shannon = 0;
    counts.forEach(count => {
      const p = count / totalIndividuals;
      if (p > 0) shannon -= p * Math.log(p);
    });

    // Simpson Index: D = 1 - Σ(pi²)
    let simpsonSum = 0;
    counts.forEach(count => {
      const p = count / totalIndividuals;
      simpsonSum += p * p;
    });
    const simpson = 1 - simpsonSum;

    // Margalef Index: D_Mg = (S-1) / ln(N)
    const margalef = (S - 1) / Math.log(totalIndividuals || 1);

    // Pielou's Evenness: J' = H' / ln(S)
    const pielou = shannon / Math.log(S || 1);

    const indices = {
      shannon: parseFloat(shannon.toFixed(4)),
      simpson: parseFloat(simpson.toFixed(4)),
      margalef: parseFloat(margalef.toFixed(4)),
      pielou: parseFloat(pielou.toFixed(4)),
      speciesRichness: S,
      totalObservations: totalIndividuals,
      interpretation: {
        shannon: shannon > 3 ? 'High diversity' : shannon > 2 ? 'Moderate diversity' : 'Low diversity',
        simpson: simpson > 0.8 ? 'High evenness' : simpson > 0.5 ? 'Moderate evenness' : 'Low evenness'
      },
      source: 'obis',
      region,
      fetchedAt: new Date().toISOString()
    };

    setInCache(cacheKey, indices, 600);

    res.json({
      success: true,
      data: indices
    });
  } catch (error) {
    console.error('Indices fetch error:', error.message);
    next(error);
  }
});

export default router;

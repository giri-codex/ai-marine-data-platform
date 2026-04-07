import Papa from 'papaparse';
import fs from 'fs';

// Marine parameter patterns for auto-detection
const MARINE_PATTERNS = {
  temperature: /temp(erature)?|sst|°c|celsius/i,
  salinity: /salin(ity)?|psu|ppt|salt/i,
  ph: /^ph$|ph_|_ph|acidity/i,
  oxygen: /oxygen|o2|do|dissolved/i,
  chlorophyll: /chloro(phyll)?|chl|phyto/i,
  depth: /depth|m$|meter/i,
  turbidity: /turbid(ity)?|ntu|clarity/i,
  nutrients: /nutri(ent)?|nitrate|phosphate|silicate/i,
  species: /species|taxa|organism|fish|name/i,
  latitude: /lat(itude)?|^y$/i,
  longitude: /lon(gitude)?|lng|^x$/i,
  date: /date|time|timestamp|datetime/i,
  biomass: /biomass|weight|kg|tons/i,
  abundance: /abundance|count|number|qty/i
};

// Parse CSV file
export const parseCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    Papa.parse(fileContent, {
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (results) => {
        const { data, meta } = results;
        
        // Detect marine parameters
        const detectedParams = [];
        const columns = meta.fields || [];
        
        columns.forEach(col => {
          for (const [param, pattern] of Object.entries(MARINE_PATTERNS)) {
            if (pattern.test(col)) {
              detectedParams.push({
                column: col,
                parameter: param,
                displayName: formatParamName(param, col)
              });
              break;
            }
          }
        });

        // Get sample rows (max 10)
        const sampleRows = data.slice(0, 10);
        
        // Calculate summary statistics
        const summary = calculateSummary(data, detectedParams);

        resolve({
          columns,
          rowCount: data.length,
          detectedParams,
          sampleRows,
          summary,
          allData: data
        });
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};

// Parse FASTA/FASTQ file
export const parseFASTA = (filePath) => {
  return new Promise((resolve, reject) => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const sequences = [];
      const lines = content.split('\n');
      
      let currentSeq = null;
      
      for (const line of lines) {
        if (line.startsWith('>')) {
          if (currentSeq) sequences.push(currentSeq);
          currentSeq = {
            id: line.slice(1).split(' ')[0],
            description: line.slice(1),
            sequence: ''
          };
        } else if (currentSeq && line.trim()) {
          currentSeq.sequence += line.trim();
        }
      }
      
      if (currentSeq) sequences.push(currentSeq);

      // Mock OTU clustering
      const otus = clusterOTUs(sequences);
      
      resolve({
        sequenceCount: sequences.length,
        totalBases: sequences.reduce((sum, s) => sum + s.sequence.length, 0),
        otus,
        otuCount: otus.length,
        sequences: sequences.slice(0, 10) // Sample
      });
    } catch (error) {
      reject(error);
    }
  });
};

// Mock OTU clustering
const clusterOTUs = (sequences) => {
  const otus = [];
  const clusterSize = Math.ceil(sequences.length / (5 + Math.floor(Math.random() * 10)));
  
  for (let i = 0; i < Math.min(20, Math.ceil(sequences.length / clusterSize)); i++) {
    otus.push({
      id: `OTU_${i + 1}`,
      size: Math.floor(clusterSize * (0.5 + Math.random())),
      representativeSeq: sequences[Math.min(i * clusterSize, sequences.length - 1)]?.id || 'unknown',
      taxonomy: generateMockTaxonomy()
    });
  }
  
  return otus;
};

const generateMockTaxonomy = () => {
  const taxa = [
    { kingdom: 'Animalia', phylum: 'Chordata', class: 'Actinopterygii', order: 'Perciformes' },
    { kingdom: 'Animalia', phylum: 'Mollusca', class: 'Cephalopoda', order: 'Teuthida' },
    { kingdom: 'Animalia', phylum: 'Arthropoda', class: 'Malacostraca', order: 'Decapoda' },
    { kingdom: 'Chromista', phylum: 'Ochrophyta', class: 'Bacillariophyceae', order: 'Naviculales' }
  ];
  return taxa[Math.floor(Math.random() * taxa.length)];
};

const formatParamName = (param, column) => {
  const units = {
    temperature: '°C',
    salinity: 'PSU',
    ph: '',
    oxygen: 'mg/L',
    chlorophyll: 'mg/m³',
    depth: 'm',
    turbidity: 'NTU'
  };
  
  const displayNames = {
    temperature: 'Temperature',
    salinity: 'Salinity',
    ph: 'pH',
    oxygen: 'Dissolved Oxygen',
    chlorophyll: 'Chlorophyll',
    depth: 'Depth',
    turbidity: 'Turbidity',
    nutrients: 'Nutrients',
    species: 'Species',
    latitude: 'Latitude',
    longitude: 'Longitude',
    date: 'Date',
    biomass: 'Biomass',
    abundance: 'Abundance'
  };

  const unit = units[param] || '';
  return unit ? `${displayNames[param] || column}(${unit})` : displayNames[param] || column;
};

const calculateSummary = (data, detectedParams) => {
  const summary = {};
  
  detectedParams.forEach(({ column, parameter }) => {
    const values = data
      .map(row => row[column])
      .filter(v => v !== null && v !== undefined && !isNaN(v));
    
    if (values.length > 0 && typeof values[0] === 'number') {
      summary[parameter] = {
        min: Math.min(...values),
        max: Math.max(...values),
        mean: values.reduce((a, b) => a + b, 0) / values.length,
        count: values.length
      };
    }
  });
  
  return summary;
};

export default { parseCSV, parseFASTA };

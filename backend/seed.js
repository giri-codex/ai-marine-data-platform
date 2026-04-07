import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

dotenv.config();

// Models
import User from './models/User.js';
import Dataset from './models/Dataset.js';
import Prediction from './models/Prediction.js';
import TaxonomyCache from './models/TaxonomyCache.js';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Dataset.deleteMany({});
    await Prediction.deleteMany({});
    await TaxonomyCache.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = await User.create([
      {
        email: 'admin@oceanus.io',
        password: 'admin123',
        name: 'Dr. Priya Sharma',
        role: 'admin',
        status: 'active',
        organization: 'CMFRI'
      },
      {
        email: 'researcher@oceanus.io',
        password: 'research123',
        name: 'Dr. Arjun Menon',
        role: 'researcher',
        status: 'active',
        organization: 'NIO Goa'
      },
      {
        email: 'policy@oceanus.io',
        password: 'policy123',
        name: 'Ananya Patel',
        role: 'policy',
        status: 'active',
        organization: 'Ministry of Fisheries'
      },
      {
        email: 'guest@oceanus.io',
        password: 'guest123',
        name: 'Rahul Kumar',
        role: 'guest',
        status: 'pending',
        organization: 'University of Mumbai'
      }
    ]);

    console.log(`Created ${users.length} users`);

    // Create datasets
    const datasets = await Dataset.create([
      {
        userId: users[1]._id,
        name: 'Arabian Sea Temperature Survey 2024',
        type: 'ocean',
        location: { type: 'Point', coordinates: [72.877, 19.076], name: 'Mumbai Coast' },
        description: 'Monthly sea surface temperature measurements from Arabian Sea',
        fileUrl: '/uploads/sample_ocean_temp.csv',
        status: 'completed',
        parsedData: {
          columns: ['Date', 'Temperature', 'Salinity', 'Depth'],
          rowCount: 365,
          detectedParams: ['Temperature(°C)', 'Salinity(PSU)', 'Depth(m)']
        }
      },
      {
        userId: users[1]._id,
        name: 'Kerala Sardine Catch Data Q1 2025',
        type: 'fish',
        location: { type: 'Point', coordinates: [76.267, 9.931], name: 'Kochi' },
        description: 'Daily catch records for Oil Sardine from Kerala coast',
        fileUrl: '/uploads/sardine_catch.csv',
        status: 'completed',
        parsedData: {
          columns: ['Date', 'Species', 'Catch_kg', 'Vessel', 'Location'],
          rowCount: 90,
          detectedParams: ['Species', 'Biomass(kg)']
        }
      },
      {
        userId: users[0]._id,
        name: 'Otolith Microchemistry Analysis',
        type: 'otolith',
        location: { type: 'Point', coordinates: [80.270, 13.082], name: 'Chennai' },
        description: 'Trace element analysis of fish otoliths for age determination',
        fileUrl: '/uploads/otolith_data.csv',
        status: 'completed'
      },
      {
        userId: users[1]._id,
        name: 'Mangrove eDNA Survey Sundarbans',
        type: 'edna',
        location: { type: 'Point', coordinates: [89.183, 21.944], name: 'Sundarbans' },
        description: 'Environmental DNA metabarcoding of Sundarbans mangrove ecosystem',
        fileUrl: '/uploads/edna_sundarbans.fasta',
        status: 'completed',
        parsedData: {
          rowCount: 15000,
          detectedParams: ['Sequences', 'OTUs']
        }
      },
      {
        userId: users[0]._id,
        name: 'Bay of Bengal Biodiversity Assessment',
        type: 'ocean',
        location: { type: 'Point', coordinates: [83.218, 17.686], name: 'Vizag' },
        description: 'Comprehensive biodiversity survey of Bay of Bengal region',
        fileUrl: '/uploads/bob_biodiversity.csv',
        status: 'completed'
      },
      {
        userId: users[2]._id,
        name: 'Fisheries Policy Impact Data 2024',
        type: 'fish',
        description: 'Economic impact assessment of marine protected areas',
        fileUrl: '/uploads/policy_impact.csv',
        status: 'completed'
      },
      {
        userId: users[1]._id,
        name: 'Coral Reef Health Andaman Islands',
        type: 'ocean',
        location: { type: 'Point', coordinates: [92.735, 11.667], name: 'Port Blair' },
        description: 'Coral bleaching and recovery monitoring data',
        fileUrl: '/uploads/coral_health.csv',
        status: 'completed'
      },
      {
        userId: users[0]._id,
        name: 'Tuna Migration Patterns Indian Ocean',
        type: 'fish',
        description: 'Satellite tagging data for yellowfin and skipjack tuna',
        fileUrl: '/uploads/tuna_migration.csv',
        status: 'completed'
      },
      {
        userId: users[1]._id,
        name: 'Microplastics Survey Gujarat Coast',
        type: 'ocean',
        location: { type: 'Point', coordinates: [72.831, 21.170], name: 'Gujarat' },
        description: 'Microplastic concentration measurements in coastal waters',
        fileUrl: '/uploads/microplastics.csv',
        status: 'completed'
      },
      {
        userId: users[0]._id,
        name: 'Zooplankton Diversity Lakshadweep',
        type: 'edna',
        location: { type: 'Point', coordinates: [72.637, 10.569], name: 'Lakshadweep' },
        description: 'Zooplankton community composition using metabarcoding',
        fileUrl: '/uploads/zooplankton_edna.fasta',
        status: 'completed'
      }
    ]);

    console.log(`Created ${datasets.length} datasets`);

    // Create taxonomy cache
    const taxonomy = await TaxonomyCache.create([
      {
        scientificName: 'sardinella longiceps',
        commonName: 'Oil Sardine',
        family: 'Clupeidae',
        order: 'Clupeiformes',
        class: 'Actinopterygii',
        phylum: 'Chordata',
        kingdom: 'Animalia',
        iucnStatus: 'LC',
        details: { habitat: 'Pelagic, neritic', distribution: 'Indian Ocean, Arabian Sea' }
      },
      {
        scientificName: 'rastrelliger kanagurta',
        commonName: 'Indian Mackerel',
        family: 'Scombridae',
        order: 'Scombriformes',
        class: 'Actinopterygii',
        phylum: 'Chordata',
        kingdom: 'Animalia',
        iucnStatus: 'LC',
        details: { habitat: 'Pelagic, coastal', distribution: 'Indo-Pacific' }
      },
      {
        scientificName: 'katsuwonus pelamis',
        commonName: 'Skipjack Tuna',
        family: 'Scombridae',
        order: 'Scombriformes',
        class: 'Actinopterygii',
        phylum: 'Chordata',
        kingdom: 'Animalia',
        iucnStatus: 'LC',
        details: { habitat: 'Epipelagic, oceanic', distribution: 'Tropical oceans worldwide' }
      },
      {
        scientificName: 'thunnus albacares',
        commonName: 'Yellowfin Tuna',
        family: 'Scombridae',
        order: 'Scombriformes',
        class: 'Actinopterygii',
        phylum: 'Chordata',
        kingdom: 'Animalia',
        iucnStatus: 'NT',
        details: { habitat: 'Epipelagic, oceanic', distribution: 'Tropical and subtropical oceans' }
      },
      {
        scientificName: 'lutjanus argentimaculatus',
        commonName: 'Mangrove Red Snapper',
        family: 'Lutjanidae',
        order: 'Perciformes',
        class: 'Actinopterygii',
        phylum: 'Chordata',
        kingdom: 'Animalia',
        iucnStatus: 'LC',
        details: { habitat: 'Reef-associated, brackish', distribution: 'Indo-Pacific, mangroves' }
      },
      {
        scientificName: 'penaeus monodon',
        commonName: 'Giant Tiger Prawn',
        family: 'Penaeidae',
        order: 'Decapoda',
        class: 'Malacostraca',
        phylum: 'Arthropoda',
        kingdom: 'Animalia',
        iucnStatus: 'NE',
        details: { habitat: 'Benthic, estuarine', distribution: 'Indo-Pacific' }
      }
    ]);

    console.log(`Created ${taxonomy.length} taxonomy entries`);

    // Create sample predictions
    const predictions = await Prediction.create([
      {
        userId: users[1]._id,
        type: 'fish-abundance',
        inputParams: { temperature: 27, salinity: 34.5, ph: 8.1, oxygen: 6.5, depth: 45 },
        result: { fishCount: 1150, diversity: 7.2, biomass: 8.5, confidence: 92, status: 'excellent' }
      },
      {
        userId: users[1]._id,
        type: 'species-classification',
        inputParams: { imageUrl: '/uploads/fish_sample.jpg' },
        result: { species: ['Sardinella longiceps'], confidence: 0.94 }
      }
    ]);

    console.log(`Created ${predictions.length} predictions`);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest credentials:');
    console.log('  Admin: admin@oceanus.io / admin123');
    console.log('  Researcher: researcher@oceanus.io / research123');
    console.log('  Policy: policy@oceanus.io / policy123');
    console.log('  Guest: guest@oceanus.io / guest123 (pending approval)');

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedData();

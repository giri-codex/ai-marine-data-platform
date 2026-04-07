# Oceanus Backend API

Production-ready Express.js + MongoDB backend for the Oceanus Marine Data Platform.

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 18+ 
- MongoDB Atlas account (free tier works)
- Cloudinary account (optional, for file uploads)

### 2. Setup

```bash
# Clone or copy the backend folder
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your credentials
nano .env
```

### 3. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP (or 0.0.0.0/0 for all)
5. Get your connection string and add to `.env`:

```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/oceanus?retryWrites=true&w=majority
```

### 4. Run

```bash
# Development with auto-reload
npm run dev

# Production
npm start

# Seed demo data
npm run seed
```

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login, returns JWT |
| GET | `/api/v1/auth/me` | Get current user (protected) |

### Admin (admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/users` | List all users |
| PATCH | `/api/v1/admin/users/:id` | Update user status/role |
| GET | `/api/v1/admin/stats` | Dashboard statistics |

### Data Upload
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/upload` | Upload & parse file (CSV/FASTA/image) |
| GET | `/api/v1/datasets` | List user's datasets |
| DELETE | `/api/v1/datasets/:id` | Delete dataset |

### Ocean Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/ocean-data` | Real-time ocean parameters |
| GET | `/api/v1/ocean-data/stations` | Monitoring stations |
| GET | `/api/v1/ocean-data/currents` | Ocean current vectors |

### Fisheries
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/fisheries-data` | Fisheries overview |
| GET | `/api/v1/fisheries-data/vessels` | Vessel tracking |
| GET | `/api/v1/fisheries-data/catches` | Catch statistics |

### Biodiversity
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/biodiversity` | Biodiversity overview |
| GET | `/api/v1/biodiversity/species` | Species list |
| GET | `/api/v1/biodiversity/edna` | eDNA analysis results |

### Map Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/map-data` | Combined GeoJSON for Marine Map |
| GET | `/api/v1/map-data/vessels` | Live vessel positions |
| GET | `/api/v1/map-data/currents` | Current vectors |

### ML Predictions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/predict` | Fish abundance prediction |
| POST | `/api/v1/predict/classify-image` | Fish species classifier |
| POST | `/api/v1/predict/analyze-edna` | eDNA sequence analysis |
| GET | `/api/v1/predict/history` | Prediction history |

### Search & Taxonomy
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/search` | Unified search |
| GET | `/api/v1/search/autocomplete` | Search suggestions |
| GET | `/api/v1/taxonomy/:name` | Species taxonomy lookup |

## 🔌 Socket.io Events

Connect to the server for real-time updates:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000');

// Live ocean/fisheries data (every 15s)
socket.on('live-update', (data) => {
  console.log('Live data:', data);
});

// New dataset uploaded
socket.on('new-upload', (data) => {
  console.log('New upload:', data);
});

// Prediction completed
socket.on('prediction-complete', (data) => {
  console.log('Prediction:', data);
});
```

## 🚢 Deployment

### Render.com

1. Create new Web Service
2. Connect your GitHub repo
3. Set:
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Add environment variables from `.env`

### Railway

1. Create new project
2. Deploy from GitHub
3. Add MongoDB Atlas connection string
4. Set `PORT` to Railway's port

### Vercel (Serverless)

Note: Socket.io won't work on Vercel. Use for REST API only.

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.js           # MongoDB connection
│   └── cloudinary.js   # File upload config
├── middleware/
│   ├── auth.js         # JWT authentication
│   ├── errorHandler.js # Error handling
│   └── upload.js       # Multer config
├── models/
│   ├── User.js
│   ├── Dataset.js
│   ├── Prediction.js
│   └── TaxonomyCache.js
├── routes/
│   ├── auth.js
│   ├── admin.js
│   ├── upload.js
│   ├── datasets.js
│   ├── ocean.js
│   ├── fisheries.js
│   ├── biodiversity.js
│   ├── map.js
│   ├── predict.js
│   ├── search.js
│   └── taxonomy.js
├── utils/
│   ├── apiFetcher.js   # External API calls
│   ├── cache.js        # Response caching
│   ├── mlModel.js      # ML predictions
│   └── parser.js       # CSV/FASTA parsing
├── server.js           # Entry point
├── seed.js             # Demo data seeder
└── .env.example
```

## 🔐 Test Credentials

After running `npm run seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@oceanus.io | admin123 |
| Researcher | researcher@oceanus.io | research123 |
| Policy | policy@oceanus.io | policy123 |
| Guest | guest@oceanus.io | guest123 |

## 🌊 External APIs Used

- **NOAA**: Ocean temperature, tides
- **BOLD Systems**: Species taxonomy
- **NCBI**: Sequence data

All external calls are cached for 3-5 minutes to reduce API load.

## 📄 License

MIT

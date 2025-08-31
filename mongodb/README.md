# MongoDB Configuration

This folder contains all MongoDB-related configuration, scripts, and initialization files for the Gazing Head project.

## Folder Structure

```
mongodb/
├── config/           # MongoDB client and configuration
│   ├── client.ts     # MongoDB connection client
│   └── index.ts      # Main configuration exports
├── init/             # Database initialization and data files
│   └── init.js       # MongoDB initialization script
├── scripts/          # MongoDB management scripts
│   ├── manage.sh     # Docker container management
│   └── seed.ts       # Data seeding from Zetcom API
└── README.md         # This file
```

## Quick Start

### 1. Start MongoDB

```bash
pnpm mongodb:start
```

### 2. Fetch Data from Zetcom API

```bash
# Fetch both artworks and persons (takes ~2 hours)
pnpm fetch

# Fetch only artworks
pnpm fetch:artworks

# Fetch only persons
pnpm fetch:persons
```

### 3. Seed MongoDB from JSON Files

```bash
# Seed both artworks and persons (takes seconds)
pnpm seed

# Seed only artworks
pnpm seed:artworks

# Seed only persons
pnpm seed:persons
```

## Usage in Your Code

```typescript
// Import MongoDB functionality
import { getCollection, getDb } from '@/mongodb/config';

// Use in your API routes or components
const artworks = await getCollection('artworks').find({}).toArray();
const db = await getDb();
```

## Environment Variables

Make sure these are set in your `.env` file:

```env
MONGODB_URI=mongodb://admin:password123@localhost:27017/gazing_head?authSource=admin
MONGODB_DB_NAME=gazing_head
MONGODB_USERNAME=admin
MONGODB_PASSWORD=password123
```

## Docker Management

```bash
pnpm mongodb:start      # Start containers
pnpm mongodb:stop       # Stop containers
pnpm mongodb:restart    # Restart containers
pnpm mongodb:status     # Check status
pnpm mongodb:reset      # Reset data
pnpm mongodb:shell      # Open MongoDB shell
```

## Web Interface

Access Mongo Express at: http://localhost:8081

- Username: `admin`
- Password: `password123`

# Ingest Directory

This directory contains data ingestion tools for populating the application database with artworks and person data from external sources.

## Structure

- **`mongodb/`** - MongoDB-related ingestion scripts and configuration
  - **`config/`** - MongoDB connection and database configuration
  - **`init/`** - Initial seed data files (JSON exports)
  - **`scripts/`** - Database seeding and data import scripts
  - **`types/`** - TypeScript type definitions for data structures
- **`zetcom/`** - Zetcom API client and integration
  - **`client.ts`** - API client for fetching data from Zetcom CMS
  - **`types.ts`** - Zetcom-specific type definitions

## Key Features

### Data Sources

- **Zetcom API**: Museum collection management system integration
- **MongoDB**: Local database storage for application data

### Data Types

- **Artworks**: Art collection objects with metadata, categories, and relationships
- **Persons**: Artists, creators, and people associated with artworks
- **Categories**: Artwork categorization and classification
- **Artistic Movements**: Art historical movements and styles
- **Keywords**: Searchable tags and descriptors

### Operations

- **Fetch**: Retrieve data from Zetcom API and save to JSON files
- **Seed**: Import JSON data into MongoDB collections
- **Transform**: Extract and normalize related data (categories, movements, keywords)

## Usage

The system provides CLI tools for data management:

```bash
# Fetch data from Zetcom API
pnpm fetch

# Seed database from JSON files
pnpm seed

# Fetch specific data types
pnpm fetch --artworks-only
pnpm fetch --persons-only
```

## Configuration

Requires environment variables for Zetcom API access:

- `ZETCOM_HOST`
- `ZETCOM_USERNAME`
- `ZETCOM_PASSWORD`
- `ZETCOM_APPLICATION`

This system enables the application to maintain an up-to-date local database of museum collection data while providing efficient querying and search capabilities.

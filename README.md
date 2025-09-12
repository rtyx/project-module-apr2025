# Gazing Head

Online collection platform for Kunsthaus Zürich's digitized collection. Gazing Head offers visitors a fast, searchable interface to explore and discover artworks from the museum's collection.

## Features

- Fast, searchable interface for artwork metadata
- Tools for curators and staff to explore, validate, and manage the collection
- Integration with Zetcom's API for data access

## Tech Stack

- Node.js
- Next.js
- Mantine UI
- Zetcom API integration

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [pnpm](https://pnpm.io/) (recommended package manager)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/University-of-London/project-module-apr2025-rtyx.git
   cd project-module-apr2025-rtyx
   ```
2. **Install dependencies:**
   ```bash
   pnpm install
   ```

### Environment Setup

1. Copy the environment file:
   ```bash
   cp env.example .env.local
   ```
2. Update the Zetcom API configuration in `.env.local`:
   ```
   ZETCOM_HOST=https://your-zetcom-instance.com
   ZETCOM_USERNAME=your_username
   ZETCOM_PASSWORD=your_password
   ZETCOM_APPLICATION=your_application_name
   ```

### RAG env

- `ES_URL` - Elasticsearch server URL (e.g., http://localhost:9200)
- `ES_API_KEY` - Elasticsearch API key for authentication
- `ES_USERNAME` - Elasticsearch username (alternative to API key)
- `ES_PASSWORD` - Elasticsearch password (alternative to API key)
- `OPENAI_API_KEY` - OpenAI API key for embeddings
- `EMBED_MODEL` - OpenAI embedding model name (e.g., text-embedding-3-small)
- `EMBED_DIMS` - Embedding dimensions (e.g., 1536)

#### Performance Tuning

- `EMBED_BATCH` - Embedding batch size (default: 256, was 64)
- `INDEX_CONCURRENCY` - Number of concurrent batches (default: 4)
- `INDEX_LANGS` - Languages to index, comma-separated (default: "en,de")

#### Debugging

- `RAG_DEBUG=1` - Enable debug logging for retrieval diagnostics in server logs

### RAG Reindexing

After changing build-doc types, mappings, or chunk structure, reindex the RAG data:

```bash
pnpm rag:index
```

**Test the reindex:**

```bash
curl -s http://localhost:3000/api/rag/answer/artwork/2114 \
  -X POST \
  -H 'content-type: application/json' \
  -d '{"q":"Wo ist es ausgestellt?"}' | jq .
```

### Running the App

1. **Start MongoDB:**

   ```bash
   pnpm mongodb:start
   ```

2. **Start the development server:**

   ```bash
   pnpm dev
   ```

3. **Access your application:**
   - **App**: http://localhost:3000
   - **MongoDB**: http://localhost:27017
   - **Mongo Express**: http://localhost:8081 (admin/password123)

## Project Structure

- `app/` — Next.js application files
- `app/api/` — API routes (to be updated for Zetcom integration)
- `app/ui/` — UI components
- `app/lib/` — Utility functions and types
- `mongodb/` — MongoDB configuration, scripts, and initialization
  - `mongodb/config/` — MongoDB client and configuration
  - `mongodb/scripts/` — Database management and seeding scripts
  - `mongodb/init/` — Database initialization scripts

## MongoDB Setup

The project includes a complete MongoDB setup with Docker. See [mongodb/README.md](ingest/mongodb/README.mdADME.md) for detailed documentation.

### Quick MongoDB Commands

```bash
# Start MongoDB
pnpm mongodb:start

# Fetch data from Zetcom API
pnpm fetch

# Seed MongoDB from JSON files
pnpm seed

# Check MongoDB status
pnpm mongodb:status
```

## Contributing

- Issues and contributions are welcome! See [issues](https://github.com/University-of-London/project-module-apr2025-rtyx/issues).

## License

ISC

## Author

Rafael Toledano Illán

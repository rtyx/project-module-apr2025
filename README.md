# Gazing Head

Online collection platform for Kunsthaus Zürich's digitized collection. Gazing Head offers visitors a fast, searchable interface to explore and discover artworks from the museum's collection.

## Features

- **AI-Powered Search**: RAG system with GPT-4o-mini and semantic search
- **Multilingual Support**: German and English interfaces and content
- **Museum Collection Browser**: Fast, searchable interface for artwork metadata
- **Hybrid Search**: Combines vector embeddings with traditional text search
- **Intelligent Chat**: Context-aware conversations about artworks and artists
- **Integration with Zetcom**: Museum collection management system API
- **Real-time Data**: MongoDB with Elasticsearch indexing
- **External Sources**: Wikipedia and cultural heritage authority files (GND, ULAN)

## Tech Stack

- Node.js 24+
- Next.js 15.5+
- React 19+
- Mantine UI 8.2+
- TypeScript 5.7
- MongoDB with Docker
- Elasticsearch for search
- OpenAI API (GPT-4o-mini, text-embedding-3-small)
- TanStack React Query
- Zetcom API integration

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v20+ recommended, v24+ preferred)
- [pnpm](https://pnpm.io/) (required package manager)
- [Docker](https://docker.com/) (for MongoDB)
- [Elasticsearch](https://www.elastic.co/) (for RAG search)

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

### RAG System

The project includes a sophisticated Retrieval-Augmented Generation (RAG) system for intelligent conversations about the museum collection:

- **Hybrid Search**: Combines semantic vector search with keyword matching
- **Context-Aware Responses**: Adapts answers based on current artwork/person being viewed
- **Source Attribution**: All responses include numbered citations to original sources
- **Multilingual Processing**: Handles German and English content seamlessly
- **External Integration**: Incorporates Wikipedia and authority file data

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

### Docker (App + Services)

The repository includes a production-ready Docker setup for the Next.js app along with MongoDB and Elasticsearch.

Build and run the full stack:

```bash
docker compose up --build -d
```

Environment is passed via `docker-compose.yml`. To override, create a `.env` file and reference variables there, or edit the `web` service `environment` block. For local dev, keep using `pnpm dev`.

Useful endpoints:

- App: http://localhost:3000
- Mongo Express: http://localhost:8081
- Elasticsearch: http://localhost:9200

Rebuild after changes:

```bash
docker compose build web && docker compose up -d web
```

## Project Structure

- **`app/`** — Next.js 15+ App Router application with internationalization
- **`ingest/`** — Data ingestion tools for MongoDB and Zetcom API integration
- **`prompts/`** — RAG prompt engineering and context formatting utilities
- **`public/`** — Static assets (logos, images, social media assets)
- **`rag/`** — Complete RAG system with hybrid search and conversation management
- **`scripts/`** — Utility scripts for document building, indexing, and database management
- **`transform/`** — Data transformation pipeline for searchable document chunks
- **`evaluation/`** — Comprehensive testing framework (NDCG, k6 performance tests)
- **`docs/`** — Project documentation and architecture diagrams
- **`types/`** — Global TypeScript type declarations

Each directory contains a detailed README.md explaining its contents and functionality.

## MongoDB Setup

The project includes a complete MongoDB setup with Docker. See [ingest/README.md](ingest/README.md) for detailed documentation.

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

## Testing

The project includes comprehensive testing with Jest for unit tests and Playwright for end-to-end tests.

### Unit Tests

Run unit tests with Jest:

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

### End-to-End Tests

Run Playwright end-to-end tests:

```bash
# Run tests headlessly
pnpm test:e2e

# Open Playwright Test Runner (interactive)
pnpm test:e2e:ui

# Run tests with browser UI
pnpm test:e2e:headed

# Run tests in Chrome
pnpm test:e2e:chrome
```

**Prerequisites for E2E tests:**

1. Start the development server: `pnpm dev`
2. Ensure the app is accessible at `http://localhost:3000`

The E2E tests cover:

- Homepage functionality and navigation
- Search modal and search execution
- Language switching
- Artworks page navigation and filtering
- Responsive behavior across different viewport sizes

See [tests/e2e/README.md](tests/e2e/README.md) for detailed testing documentation.

## Contributing

- Issues and contributions are welcome! See [issues](https://github.com/University-of-London/project-module-apr2025-rtyx/issues).

## License

ISC

## Author

Rafael Toledano Illán

# Scripts Directory

This directory contains utility scripts for RAG document processing, search index building, and database management.

## Scripts

### `build-docs.ts`

Main orchestrator for RAG document building from raw data sources.

**Purpose**: Converts museum collection data into searchable document chunks for the RAG system
**Features**:

- Coordinates document building pipeline using specialized transform modules
- Handles artwork and person document processing
- Supports external data sources (Wikipedia, authority files)
- Optimizes chunks for search relevance and embeddings
- Converts internal format to RAG-compatible ChunkDoc format

### `build-index.ts`

RAG indexing script for creating and maintaining Elasticsearch search indices.

**Usage**:

```bash
pnpm rag:index                                     # Normal indexing (all languages)
pnpm tsx scripts/build-index.ts --force-recreate   # Force recreate index
pnpm tsx scripts/build-index.ts --test-mode        # Test mode with limited data
```

**Features**:

- Bulk indexing with rate limiting and checkpointing
- Selective re-indexing for specific entities
- Embedding generation with caching
- Multi-language support (German/English)
- Progress tracking and error recovery
- Test mode for development

### `manage-db.sh`

MongoDB Docker container management script.

**Usage**:

```bash
./scripts/manage-db.sh {start|stop|restart|logs|status|reset|shell}
```

**Commands**:

- `start` - Start MongoDB containers
- `stop` - Stop MongoDB containers
- `restart` - Restart MongoDB containers
- `logs` - Show MongoDB logs
- `status` - Show container status
- `reset` - Reset containers and data
- `shell` - Open MongoDB shell

## Test Files

### `build-docs.test.ts`

Comprehensive unit tests for document building functionality, including artwork and person document processing.

### `build-index.test.ts`

Tests for indexing operations, embedding generation, and search functionality.

### `document-building.test.ts`

Additional tests for document building edge cases and validation.

### `indexing-script.test.ts`

Tests for the main indexing script operations and checkpointing.

## Configuration

### Environment Variables

- `MONGODB_URI` - MongoDB connection string
- `MONGODB_DB_NAME` - Database name
- `OPENAI_API_KEY` - OpenAI API key for embeddings and chat completions
- `EMBED_MODEL` - OpenAI embedding model name (text-embedding-3-small)
- `EMBED_DIMS` - Embedding dimensions (1536)
- `EMBED_BATCH` - Batch size for embedding generation (256)
- `INDEX_LANGS` - Comma-separated language codes (en,de)
- `ES_URL` - Elasticsearch server URL
- `ES_API_KEY` - Elasticsearch API key for authentication

### Features

- **Checkpointing**: Resume interrupted indexing operations
- **Rate Limiting**: Respects API rate limits for embeddings
- **Batch Processing**: Efficient bulk operations
- **Error Recovery**: Robust error handling and retry logic
- **Progress Tracking**: Detailed logging and status reporting

These scripts form the backbone of the data processing pipeline that transforms raw museum collection data into a
searchable, semantically-aware knowledge base for the RAG system.

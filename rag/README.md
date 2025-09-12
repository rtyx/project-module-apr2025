# RAG Directory

This directory contains the Retrieval-Augmented Generation (RAG) system that powers the intelligent museum assistant chatbot for answering questions about artworks and artists.

## Structure

- **`embeddings.ts`** - OpenAI embeddings utilities for vector search
- **`index.ts`** - Main RAG orchestration and chat completion logic
- **`query-transform.ts`** - Query preprocessing and transformation utilities
- **`scoring/`** - Relevance scoring algorithms for search results
- **`stores/`** - Data storage and retrieval backends (Elasticsearch)
- **`synthesize/`** - Context selection and synthesis logic
- **`types/`** - Core TypeScript type definitions
- **`validators/`** - Input validation and data integrity checks

## Key Components

### RAG Pipeline

The main `index.ts` orchestrates the complete RAG workflow:

1. **Query Processing**: Sanitizes and transforms user questions
2. **Retrieval**: Hybrid search combining vector and lexical matching
3. **Context Selection**: Intelligent filtering and ranking of relevant documents
4. **Generation**: LLM completion with conversation history
5. **Caching**: Embedding cache with LRU eviction for performance

### Search & Retrieval

- **Hybrid Search**: Combines semantic (vector) and keyword (BM25) search
- **Elasticsearch Integration**: Full-text and vector search capabilities
- **Intelligent Filtering**: Context-aware result filtering and ranking
- **Multi-language Support**: German and English content handling

### Document Types

- **Artworks**: Museum collection objects with rich metadata
- **Persons**: Artists, collectors, dealers, and historical figures
- **External Sources**: Wikipedia, authority files (GND, ULAN)
- **Structured Sections**: Facts, descriptions, provenance, literature

### Context Management

- **Document Chunking**: Intelligent text segmentation for relevance
- **Citation Tracking**: Source attribution for fact verification
- **Conversation History**: Session-based chat memory
- **Priority Scoring**: Content importance weighting

### Advanced Features

#### Query Transformation

- **Intent Recognition**: Understanding question types and context
- **Entity Extraction**: Identifying artwork, person, and concept references
- **Query Expansion**: Enhancing searches with related terms

#### Relevance Scoring

- **Multi-factor Scoring**: Combines semantic similarity, keyword match, and metadata
- **Context-aware Ranking**: Prioritizes content based on current viewing context
- **Temporal Relevance**: Considers recency and historical significance

#### Synthesis & Selection

- **Smart Context Selection**: Chooses most relevant information chunks
- **Redundancy Elimination**: Removes duplicate or conflicting information
- **Citation Management**: Maintains source references throughout pipeline

## Integration Points

### Data Sources

- **MongoDB**: Primary collection database
- **Elasticsearch**: Search and retrieval engine
- **External APIs**: Wikipedia, authority files

### LLM Integration

- **OpenAI GPT-4o-mini**: Chat completion (configurable via LLM_MODEL env var)
- **Embedding Models**: text-embedding-3-small for vector search
- **Conversation Management**: Session-based chat history

### Application Integration

- **API Endpoints**: RESTful interfaces for frontend consumption
- **Multilingual Support**: German/English language switching

This RAG system enables sophisticated, context-aware conversations about the Kunsthaus Zürich collection while maintaining accuracy through proper source attribution and intelligent content selection.

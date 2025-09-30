# RAG Directory

This directory contains the comprehensive Retrieval-Augmented Generation (RAG) system that powers the intelligent museum assistant chatbot for answering questions about artworks and artists in the Kunsthaus Zürich collection.

## Structure

- **`embeddings.ts`** - OpenAI embeddings utilities for vector search and semantic similarity
- **`index.ts`** - Main RAG orchestration and chat completion logic
- **`stores/`** - Data storage and retrieval backends (Elasticsearch integration)
- **`synthesize/`** - Context selection and synthesis logic for response generation
- **`types/`** - Core TypeScript type definitions for RAG components

## Key Components

### RAG Pipeline

The main `index.ts` orchestrates the complete RAG workflow:

1. **Query Processing**: Sanitizes and transforms user questions with intent recognition
2. **Retrieval**: Hybrid search combining vector embeddings with lexical matching
3. **Context Selection**: Intelligent filtering and ranking of relevant documents
4. **Generation**: LLM completion with conversation history and source attribution
5. **Caching**: Embedding cache with LRU eviction for optimal performance

### Search & Retrieval

- **Hybrid Search Architecture**: Combines semantic (vector) and keyword (BM25) search for optimal results
- **Elasticsearch Integration**: Full-text and vector search capabilities with advanced querying
- **Intelligent Filtering**: Context-aware result filtering and ranking based on user intent
- **Multi-language Support**: German and English content handling with cultural context preservation

### Document Types

- **Artworks**: Museum collection objects with comprehensive metadata and relationships
- **Persons**: Artists, collectors, dealers, and historical figures with biographical data
- **External Sources**: Wikipedia, authority files (GND, ULAN) for enriched context
- **Structured Sections**: Facts, descriptions, provenance, literature, and exhibition history

### Context Management

- **Document Chunking**: Intelligent text segmentation optimized for relevance and coherence
- **Citation Tracking**: Comprehensive source attribution for fact verification and transparency
- **Conversation History**: Session-based chat memory with context preservation
- **Priority Scoring**: Content importance weighting based on cultural significance

### Advanced Features

#### Query Processing

- **Intent Recognition**: Understanding question types and cultural context
- **Entity Extraction**: Identifying artwork, person, and concept references
- **Query Expansion**: Enhancing searches with related cultural terms and synonyms

#### Relevance Scoring

- **Multi-factor Scoring**: Combines semantic similarity, keyword match, and cultural metadata
- **Context-aware Ranking**: Prioritizes content based on current viewing context and user intent
- **Temporal Relevance**: Considers historical significance and cultural importance

#### Synthesis & Selection

- **Smart Context Selection**: Chooses most relevant information chunks for response generation
- **Redundancy Elimination**: Removes duplicate or conflicting information while preserving diversity
- **Citation Management**: Maintains source references throughout the entire pipeline

## Integration Points

### Data Sources

- **MongoDB**: Primary collection database with optimized indexing
- **Elasticsearch**: Advanced search and retrieval engine with vector capabilities
- **External APIs**: Wikipedia, authority files (GND, ULAN) for enriched context

### LLM Integration

- **OpenAI GPT-4o-mini**: Chat completion with cultural sensitivity (configurable via LLM_MODEL env var)
- **Embedding Models**: text-embedding-3-small for vector search and semantic similarity
- **Conversation Management**: Session-based chat history with context preservation

### Application Integration

- **API Endpoints**: RESTful interfaces for frontend consumption with comprehensive error handling
- **Multilingual Support**: German/English language switching with cultural context preservation

This RAG system enables sophisticated, context-aware conversations about the Kunsthaus Zürich collection while maintaining accuracy through proper source attribution, intelligent content selection, and comprehensive evaluation frameworks.

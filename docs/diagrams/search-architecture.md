# Search Architecture Diagram

This diagram shows the refactored search architecture with unified search orchestration and intelligent query routing.

```mermaid
flowchart TD
    %% Client Layer
    Client[🌐 Client Application<br/>Web Browser, Mobile]

    %% API Layer
    subgraph "API Layer"
        ArtworkRoute[🎨 Artwork Route<br/>/api/[lang]/artworks]
    end

    %% Search Service Layer
    subgraph "Search Service Layer"
        SearchService[🔍 Search Service<br/>Unified orchestration]
        QueryUtils[⚙️ Query Utils<br/>Query analysis & strategy]
    end

    %% Search Strategies
    subgraph "Search Strategies"
        SemanticSearch[🧠 Semantic Search<br/>RAG-based discovery]
        SolrSearch[🔍 Solr Search<br/>Direct database queries]
    end

    %% AI Services
    subgraph "AI Services"
        EmbeddingService[🔢 Embedding Service<br/>OpenAI text-embedding-3-small]
        HybridSearch[🔍 Hybrid Search<br/>BM25 + Vector search]
    end

    %% Data Services
    subgraph "Data Services"
        SolrClient[🍃 Solr Client<br/>MongoDB queries]
        DataMappers[📊 Data Mappers<br/>Raw to app models]
    end

    %% Data Storage
    subgraph "Data Storage"
        MongoDB[(🍃 MongoDB<br/>Artwork collection)]
        Elasticsearch[(🔍 Elasticsearch<br/>Search index & vectors)]
    end

    %% External Services
    OpenAI[🤖 OpenAI API<br/>Embeddings & LLM]

    %% Request Flow
    Client --> ArtworkRoute
    ArtworkRoute --> SearchService

    %% Search Service Flow
    SearchService --> QueryUtils
    QueryUtils --> SearchService

    %% Strategy Selection
    SearchService -->|Simple Query<br/>1 word| SolrSearch
    SearchService -->|Complex Query<br/>2+ words| SemanticSearch

    %% Semantic Search Flow
    SemanticSearch --> EmbeddingService
    EmbeddingService --> OpenAI
    SemanticSearch --> HybridSearch
    HybridSearch --> Elasticsearch
    SemanticSearch --> SolrClient
    SolrClient --> MongoDB

    %% Solr Search Flow
    SolrSearch --> SolrClient
    SolrClient --> MongoDB

    %% Data Processing
    SolrClient --> DataMappers
    DataMappers --> SearchService
    SearchService --> ArtworkRoute
    ArtworkRoute --> Client

    %% Styling
    classDef client fill:#e1f5fe
    classDef api fill:#e8f5e8
    classDef service fill:#fff3e0
    classDef strategy fill:#f3e5f5
    classDef ai fill:#fce4ec
    classDef data fill:#ffebee
    classDef storage fill:#f1f8e9
    classDef external fill:#e0f2f1

    class Client client
    class ArtworkRoute api
    class SearchService,QueryUtils service
    class SemanticSearch,SolrSearch strategy
    class EmbeddingService,HybridSearch ai
    class SolrClient,DataMappers data
    class MongoDB,Elasticsearch storage
    class OpenAI external
```

## Search Architecture Overview

The refactored search system implements intelligent query routing with the following key components:

### Query Analysis & Routing

1. **Query Utils** (`/app/lib/query-utils.ts`)
   - Analyzes query complexity (word count)
   - Determines optimal search strategy
   - Sanitizes and normalizes queries

2. **Search Service** (`/app/lib/search-service.ts`)
   - Unified orchestration layer
   - Handles both search strategies
   - Applies filters and pagination
   - Manages result transformation

### Search Strategies

#### Simple Queries (1 word)

- **Strategy**: Direct Solr search
- **Use Case**: Exact matches, artist names, categories
- **Performance**: Fast, optimized for precise results
- **Example**: "monet", "sculpture", "impressionism"

#### Complex Queries (2+ words)

- **Strategy**: Semantic search via RAG system
- **Use Case**: Conceptual searches, descriptive queries
- **Performance**: Slower but more intelligent
- **Example**: "impressionist landscape paintings", "van gogh sunflowers"

### Data Flow Patterns

#### Simple Query Flow

```
Query → Query Analysis → Solr Search → MongoDB → Data Mapping → Response
```

#### Complex Query Flow

```
Query → Query Analysis → Semantic Search → Embedding Generation → Hybrid Search → Elasticsearch → Artwork ID Extraction → Solr Search → MongoDB → Data Mapping → Response
```

### Key Benefits

1. **Performance Optimization**: Simple queries use fast direct database access
2. **Intelligent Discovery**: Complex queries leverage AI-powered semantic understanding
3. **Maintainability**: Clean separation of concerns with focused modules
4. **Testability**: Each component is independently testable
5. **Extensibility**: Easy to add new search strategies or modify existing ones

### Error Handling

- **Graceful Degradation**: Semantic search failures fall back to empty results
- **Comprehensive Logging**: All search operations are logged for debugging
- **Type Safety**: Full TypeScript support with proper error types

This architecture ensures optimal search performance while maintaining the flexibility to handle both simple and complex
user queries effectively.

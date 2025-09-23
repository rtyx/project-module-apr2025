# API Routes and Data Flow Diagram

This diagram shows the API route structure and data flow patterns based on the actual Next.js App Router implementation.

```mermaid
graph TB
    %% Client Layer
    Client[🌐 Client Applications<br/>Web Browser, Mobile]

    %% API Gateway Layer
    subgraph "Next.js API Routes"
        direction TB

        %% Language-specific routes
        subgraph "Internationalized Routes (/api/[lang]/)"
            ArtworkRoutes[🎨 Artwork Routes<br/>/artworks, /artworks/[id], /artworks/count]
            PersonRoutes[👥 Person Routes<br/>/persons, /persons/[id], /persons/search]
            RAGRoutes[🧠 RAG Routes<br/>/rag/answer, /rag/query, /rag/answer/[type]/[id]]
            CategoryRoutes[📂 Category Routes<br/>/categories, /movements, /keywords]
            ProvenanceRoutes[📜 Provenance Routes<br/>/provenance-statuses]
        end

        %% Global routes
        subgraph "Global Routes (/api/)"
            ImageProxy[📸 Image Proxy<br/>/zetcom-images/[...params]]
        end
    end

    %% Service Layer
    subgraph "Service Layer"
        direction TB

        %% Data Services
        subgraph "Data Services"
            MongoService[🍃 MongoDB Service<br/>Collection queries]
            ESService[🔍 Elasticsearch Service<br/>Search & vectors]
            ZetcomService[🏛️ Zetcom Service<br/>External museum API]
        end

        %% AI Services
        subgraph "AI Services"
            EmbeddingService[🔢 Embedding Service<br/>OpenAI embeddings]
            LLMService[🤖 LLM Service<br/>OpenAI GPT-4o-mini]
        end

        %% Search Services
        subgraph "Search Services"
            SearchService[🔍 Search Service<br/>Unified search orchestration]
            SemanticSearch[🧠 Semantic Search<br/>RAG-based artwork discovery]
            QueryUtils[⚙️ Query Utils<br/>Query analysis & strategy]
        end

        %% Transform Services
        subgraph "Transform Services"
            DataMappers[📊 Data Mappers<br/>Raw to App models]
            ChunkBuilders[📄 Chunk Builders<br/>Content to search chunks]
        end
    end

    %% Data Layer
    subgraph "Data Storage"
        MongoDB[(🍃 MongoDB<br/>Collections: artworks, persons)]
        Elasticsearch[(🔍 Elasticsearch<br/>Index: khz-chunks)]
        ZetcomAPI[(🏛️ Zetcom API<br/>Museum collection system)]
    end

    %% Request Flow Connections
    Client --> ArtworkRoutes
    Client --> PersonRoutes
    Client --> RAGRoutes
    Client --> CategoryRoutes
    Client --> ProvenanceRoutes
    Client --> ImageProxy

    %% Artwork API Flow
    ArtworkRoutes --> SearchService
    SearchService --> QueryUtils
    SearchService --> SemanticSearch
    SearchService --> MongoService
    SearchService --> DataMappers
    SemanticSearch --> ESService
    SemanticSearch --> EmbeddingService
    MongoService --> MongoDB

    %% Person API Flow
    PersonRoutes --> MongoService
    PersonRoutes --> ESService
    PersonRoutes --> DataMappers

    %% RAG API Flow
    RAGRoutes --> ESService
    RAGRoutes --> EmbeddingService
    RAGRoutes --> LLMService
    ESService --> Elasticsearch

    %% Category/Metadata Flow
    CategoryRoutes --> MongoService
    ProvenanceRoutes --> MongoService

    %% Image Proxy Flow
    ImageProxy --> ZetcomService
    ZetcomService --> ZetcomAPI

    %% Data Transformation Flow
    DataMappers --> ChunkBuilders
    ChunkBuilders --> ESService

    %% External Service Connections
    EmbeddingService -.-> OpenAI[☁️ OpenAI API<br/>Embeddings]
    LLMService -.-> OpenAI

    %% Styling
    classDef client fill:#e1f5fe
    classDef routes fill:#e8f5e8
    classDef services fill:#fff3e0
    classDef search fill:#e3f2fd
    classDef ai fill:#f3e5f5
    classDef data fill:#ffebee
    classDef external fill:#f1f8e9

    class Client client
    class ArtworkRoutes,PersonRoutes,RAGRoutes,CategoryRoutes,ProvenanceRoutes,ImageProxy routes
    class MongoService,ESService,ZetcomService,DataMappers,ChunkBuilders services
    class SearchService,SemanticSearch,QueryUtils search
    class EmbeddingService,LLMService ai
    class MongoDB,Elasticsearch,ZetcomAPI data
    class OpenAI external
```

## API Route Structure

### Internationalized Routes (`/api/[lang]/`)

All main API routes support language-specific access with `lang` parameter (`en` or `de`):

#### Artwork Routes

- `GET /api/[lang]/artworks` - List artworks with filtering and pagination, or get multiple artworks by IDs (use `ids`
  query parameter)
- `GET /api/[lang]/artworks/[id]` - Get specific artwork details
- `GET /api/[lang]/artworks/count` - Get total artwork count

#### Person Routes

- `GET /api/[lang]/persons` - List persons with filtering
- `GET /api/[lang]/persons/[id]` - Get specific person details
- `GET /api/[lang]/persons/[id]/name` - Get person name only
- `GET /api/[lang]/persons/search` - Search persons with text queries

#### RAG Routes

- `POST /api/[lang]/rag/answer` - General RAG question answering
- `POST /api/[lang]/rag/query` - Search without LLM generation
- `POST /api/[lang]/rag/answer/artwork/[id]` - Artwork-specific questions
- `POST /api/[lang]/rag/answer/person/[id]` - Person-specific questions

#### Metadata Routes

- `GET /api/[lang]/categories` - Get artwork categories
- `GET /api/[lang]/movements` - Get art movements
- `GET /api/[lang]/keywords` - Get classification keywords
- `GET /api/[lang]/provenance-statuses` - Get provenance status options

### Global Routes (`/api/`)

#### Image Proxy

- `GET /api/zetcom-images/[...params]` - Secure proxy for Zetcom images

## Data Flow Patterns

### Standard Resource Flow

1. Client sends request to resource endpoint
2. Route handler validates parameters and language
3. MongoDB service queries collection data
4. Data mappers transform raw data to application models
5. Response sent back to client

### Search Flow

1. Client sends search query
2. Route handler processes language and filters
3. Search service analyzes query complexity
4. For complex queries: Semantic search via RAG system
5. For simple queries: Direct Solr search
6. Results ranked, filtered, and paginated
7. Mapped results returned to client

### RAG Flow

1. Client sends natural language question
2. Query processed and embedded via OpenAI
3. Hybrid search retrieves relevant context
4. Context and query sent to LLM service
5. Generated answer with citations returned

### Image Flow

1. Client requests artwork image
2. Image proxy validates and processes request
3. Zetcom service fetches from museum API
4. Image streamed back through proxy

This architecture ensures scalable, maintainable API design with proper separation of concerns and support for
internationalization.

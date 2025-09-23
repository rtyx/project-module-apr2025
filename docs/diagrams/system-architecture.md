# System Architecture Diagram

This diagram shows the overall system architecture of the Gazing Head platform based on the actual codebase
implementation.

```mermaid
graph TB
    %% External Systems
    User[👤 User Browser]
    Zetcom[🏛️ Zetcom Museum API]
    OpenAI[🤖 OpenAI API<br/>GPT-4o-mini & Embeddings]

    %% Frontend Layer
    subgraph "Frontend Layer"
        NextJS[⚛️ Next.js 15 App Router<br/>React 19<br/>Mantine UI]
        I18N[🌐 i18n Support<br/>German/English]
        IIIF[🖼️ IIIF Viewer<br/>OpenSeadragon]
    end

    %% API Layer
    subgraph "API Layer"
        APIRoutes[🔌 API Routes]
        RAGEndpoint("🧠 RAG Endpoints<br/>/api/[lang]/rag/")
        ArtworkAPI("🎨 Artwork API<br/>/api/[lang]/artworks/")
        PersonAPI("👥 Person API<br/>/api/[lang]/persons/")
        ImageProxy[📸 Zetcom Image Proxy<br/>/api/zetcom-images/]
    end

    %% Business Logic Layer
    subgraph "Business Logic Layer"
        RAGPipeline[🔄 RAG Pipeline]
        SearchService[🔍 Search Service<br/>Unified search orchestration]
        SemanticSearch[🧠 Semantic Search<br/>RAG-based discovery]
        QueryUtils[⚙️ Query Utils<br/>Query analysis]
        DataMappers[📊 Data Mappers]
        Transformers[⚙️ Content Transformers]
        ChunkBuilders[📄 Document Chunk Builders]
    end

    %% Data Layer
    subgraph "Data Storage Layer"
        MongoDB[(🍃 MongoDB<br/>Collection Data)]
        Elasticsearch[(🔍 Elasticsearch<br/>Search Index & Vectors)]
    end

    %% Infrastructure Layer
    subgraph "Infrastructure"
        Docker[🐳 Docker Compose]
        MongoExpress[📊 Mongo Express]
        Kibana[📈 Kibana]
    end

    %% Data Flow Connections
    User --> NextJS
    NextJS --> I18N
    NextJS --> IIIF
    NextJS --> APIRoutes

    APIRoutes --> RAGEndpoint
    APIRoutes --> ArtworkAPI
    APIRoutes --> PersonAPI
    APIRoutes --> ImageProxy

    RAGEndpoint --> RAGPipeline
    ArtworkAPI --> SearchService
    PersonAPI --> DataMappers
    ImageProxy --> Zetcom

    SearchService --> QueryUtils
    SearchService --> SemanticSearch
    SearchService --> DataMappers
    SemanticSearch --> Elasticsearch
    SemanticSearch --> OpenAI

    RAGPipeline --> OpenAI
    RAGPipeline --> Elasticsearch
    DataMappers --> MongoDB
    Transformers --> ChunkBuilders
    ChunkBuilders --> Elasticsearch

    %% External integrations
    Zetcom -.-> MongoDB
    MongoDB -.-> Transformers

    %% Infrastructure connections
    Docker -.-> MongoDB
    Docker -.-> Elasticsearch
    MongoDB -.-> MongoExpress
    Elasticsearch -.-> Kibana

    %% Styling
    classDef external fill:#e1f5fe
    classDef frontend fill:#f3e5f5
    classDef api fill:#e8f5e8
    classDef logic fill:#fff3e0
    classDef data fill:#ffebee
    classDef infra fill:#f1f8e9

    class User,Zetcom,OpenAI external
    class NextJS,I18N,IIIF frontend
    class APIRoutes,RAGEndpoint,ArtworkAPI,PersonAPI,ImageProxy api
    class RAGPipeline,SearchService,SemanticSearch,QueryUtils,DataMappers,Transformers,ChunkBuilders logic
    class MongoDB,Elasticsearch data
    class Docker,MongoExpress,Kibana infra
```

## Architecture Overview

The Gazing Head system implements a modern three-tier architecture with the following key components:

### Frontend Layer

- **Next.js 15** with App Router for server-side rendering and routing
- **React 19** with Mantine UI components for the user interface
- **Internationalization** support for German and English
- **IIIF viewer** integration for high-resolution artwork viewing

### API Layer

- **RESTful API routes** following Next.js App Router conventions
- **RAG endpoints** for AI-powered question answering
- **Resource APIs** for artworks, persons, and metadata
- **Image proxy** for secure Zetcom image access

### Business Logic Layer

- **RAG Pipeline** for retrieval-augmented generation
- **Search Service** for unified search orchestration and query routing
- **Semantic Search** for RAG-based artwork discovery using embeddings
- **Query Utils** for query analysis and search strategy determination
- **Data mappers** for transforming raw data to application models
- **Content transformers** for processing museum data
- **Document chunk builders** for optimizing content for search

### Data Storage Layer

- **MongoDB** for authoritative collection data storage
- **Elasticsearch** for hybrid search and vector storage

### Infrastructure

- **Docker Compose** for orchestrated deployment
- **Management tools** (Mongo Express, Kibana) for monitoring

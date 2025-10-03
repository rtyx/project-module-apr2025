# System Architecture Diagram

This diagram shows the current system architecture of the Gazing Head platform based on the actual codebase
implementation as of 2025.

```mermaid
graph TB
    %% External Systems
    User[👤 User Browser]
    Zetcom[🏛️ Zetcom Museum API<br/>Collection Management System]
    OpenAI[🤖 OpenAI API<br/>GPT-4o-mini & text-embedding-3-small]
    Solr[🔍 Kunsthaus Solr<br/>collection.kunsthaus.ch]

    %% Frontend Layer
    subgraph "Frontend Layer"
        NextJS[⚛️ Next.js 15 App Router<br/>React 19 + Mantine UI 8.2]
        I18N[🌐 i18n Support<br/>German/English]
        IIIF[🖼️ IIIF Viewer<br/>OpenSeadragon]
    end

    %% API Layer
    subgraph "API Layer"
        APIRoutes[🔌 API Routes<br/>Next.js App Router]
        RAGQuery[🧠 RAG Query<br/>/api/&#91;lang&#93;/rag/query]
        RAGAnswer[💬 RAG Answer<br/>/api/&#91;lang&#93;/rag/answer]
        ArtworkAPI[🎨 Artwork API<br/>/api/&#91;lang&#93;/artworks/]
        PersonAPI[👥 Person API<br/>/api/&#91;lang&#93;/persons/]
        ImageProxy[📸 Image Proxy<br/>/api/images/]
        MetadataAPI[📊 Metadata APIs<br/>Categories, Movements, Keywords]
    end

    %% Service-Controller Layer
    subgraph "Service-Controller Layer"
        BaseController[🏗️ Base Controller<br/>Error handling & responses]
        ArtworkController[🎨 Artwork Controller]
        PersonController[👥 Person Controller]
        RAGController[🧠 RAG Controller]
        MetadataControllers[📊 Metadata Controllers]

        ArtworkService[🎨 Artwork Service]
        PersonService[👥 Person Service]
        RAGService[🧠 RAG Service]
        MetadataServices[📊 Metadata Services]
    end

    %% Business Logic Layer
    subgraph "Business Logic Layer"
        RAGPipeline[🔄 RAG Pipeline<br/>Hybrid search + LLM]
        SearchService[🔍 Search Service<br/>Unified orchestration]
        SemanticSearch[🧠 Semantic Search<br/>Vector + BM25]
        QueryUtils[⚙️ Query Utils<br/>Query analysis & strategy]
        DataMappers[📊 Data Mappers<br/>Raw to app models]
        Transformers[⚙️ Content Transformers<br/>Document processing]
        ChunkBuilders[📄 Chunk Builders<br/>Search optimization]
        EmbeddingService[🔢 Embedding Service<br/>OpenAI integration]
    end

    %% Data Layer
    subgraph "Data Storage Layer"
        MongoDB[(🍃 MongoDB 7.0<br/>Source of Truth<br/>Collections: artworks, persons)]
        Elasticsearch[(🔍 Elasticsearch 8.11<br/>Search Index & Vectors<br/>Index: khz-chunks)]
    end

    %% Infrastructure Layer
    subgraph "Infrastructure"
        Docker[🐳 Docker Compose<br/>Multi-container orchestration]
        MongoExpress[📊 Mongo Express<br/>Database admin UI]
        Kibana[📈 Kibana<br/>Elasticsearch admin UI]
    end

    %% Data Flow Connections
    User --> NextJS
    NextJS --> I18N
    NextJS --> IIIF
    NextJS --> APIRoutes

    APIRoutes --> RAGQuery
    APIRoutes --> RAGAnswer
    APIRoutes --> ArtworkAPI
    APIRoutes --> PersonAPI
    APIRoutes --> ImageProxy
    APIRoutes --> MetadataAPI

    %% Service-Controller connections
    RAGQuery --> RAGController
    RAGAnswer --> RAGController
    ArtworkAPI --> ArtworkController
    PersonAPI --> PersonController
    MetadataAPI --> MetadataControllers

    RAGController --> RAGService
    ArtworkController --> ArtworkService
    PersonController --> PersonService
    MetadataControllers --> MetadataServices

    %% Business logic connections
    RAGService --> RAGPipeline
    ArtworkService --> SearchService
    PersonService --> DataMappers
    ImageProxy --> Zetcom

    SearchService --> QueryUtils
    SearchService --> SemanticSearch
    SearchService --> DataMappers
    SemanticSearch --> Elasticsearch
    SemanticSearch --> EmbeddingService
    EmbeddingService --> OpenAI

    RAGPipeline --> OpenAI
    RAGPipeline --> Elasticsearch
    DataMappers --> MongoDB
    Transformers --> ChunkBuilders
    ChunkBuilders --> Elasticsearch

    %% External integrations
    Zetcom -.-> MongoDB
    MongoDB -.-> Transformers
    SearchService --> Solr

    %% Infrastructure connections
    Docker -.-> MongoDB
    Docker -.-> Elasticsearch
    Docker -.-> NextJS
    MongoDB -.-> MongoExpress
    Elasticsearch -.-> Kibana

    %% Styling
    classDef external fill:#e1f5fe
    classDef frontend fill:#f3e5f5
    classDef api fill:#e8f5e8
    classDef service fill:#e3f2fd
    classDef logic fill:#fff3e0
    classDef data fill:#ffebee
    classDef infra fill:#f1f8e9

    class User,Zetcom,OpenAI,Solr external
    class NextJS,I18N,IIIF frontend
    class APIRoutes,RAGQuery,RAGAnswer,ArtworkAPI,PersonAPI,ImageProxy,MetadataAPI api
    class BaseController,ArtworkController,PersonController,RAGController,MetadataControllers,ArtworkService,PersonService,RAGService,MetadataServices service
    class RAGPipeline,SearchService,SemanticSearch,QueryUtils,DataMappers,Transformers,ChunkBuilders,EmbeddingService logic
    class MongoDB,Elasticsearch data
    class Docker,MongoExpress,Kibana infra
```

## Architecture Overview

The Gazing Head system implements a modern layered architecture with service-controller pattern and comprehensive RAG capabilities:

### Frontend Layer

- **Next.js 15** with App Router for server-side rendering and routing
- **React 19** with Mantine UI 8.2 components for the user interface
- **Internationalization** support for German and English
- **IIIF viewer** integration for high-resolution artwork viewing
- **Chat Container** for AI-powered question answering
- **Search Modal** for global search functionality
- **Sidebar Navigation** with collapsible menu system

### API Layer

- **RESTful API routes** following Next.js App Router conventions
- **RAG endpoints** for AI-powered question answering (query & answer)
- **Resource APIs** for artworks, persons, and metadata
- **Image proxy** for secure Zetcom image access
- **Metadata APIs** for categories, movements, keywords, and provenance statuses

### Service-Controller Layer

- **Base Controller** with standardized error handling and response formatting
- **Service-Controller pattern** for clean separation of concerns
- **Artwork, Person, and RAG Controllers** for specific domain logic
- **Metadata Controllers** for supporting data management
- **Comprehensive error handling** with structured logging and user-friendly messages

### Business Logic Layer

- **RAG Pipeline** for retrieval-augmented generation with hybrid search
- **Search Service** for unified search orchestration and intelligent query routing
- **Semantic Search** combining vector embeddings with BM25 lexical search
- **Query Utils** for query analysis and search strategy determination
- **Data mappers** for transforming raw data to application models
- **Content transformers** for processing museum data and external sources
- **Document chunk builders** for optimizing content for search
- **Embedding Service** for OpenAI integration and vector generation

### Data Storage Layer

- **MongoDB 7.0** as the source of truth for collection data
- **Elasticsearch 8.11** for hybrid search and vector storage (khz-chunks index)
- **External Solr integration** with Kunsthaus collection system

### External Integrations

- **Zetcom Museum API** for collection management system integration
- **OpenAI API** for GPT-4o-mini and text-embedding-3-small models
- **Kunsthaus Solr** for external search capabilities
- **Wikipedia and authority files** (GND, ULAN) for enriched context

### Infrastructure

- **Docker Compose** for multi-container orchestration
- **Management tools** (Mongo Express, Kibana) for monitoring and administration
- **Health checks** and automated restart policies

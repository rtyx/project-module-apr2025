# Data Flow Diagram

This diagram shows the complete data flow from external sources through processing to user interfaces.

```mermaid
flowchart TD
    %% External Data Sources
    subgraph "External Data Sources"
        ZetcomAPI[🏛️ Zetcom Museum API<br/>Collection management system]
        WikipediaAPI[🌐 Wikipedia API<br/>Biographical data]
        GNDAPI[📚 GND Authority Files<br/>German National Library]
        ULANAPI[🎨 ULAN Getty Vocabularies<br/>Artist authority records]
        OpenAIAPI[🤖 OpenAI API<br/>Embeddings & LLM]
    end

    %% Data Ingestion Layer
    subgraph "Data Ingestion & Processing"
        ZetcomClient[📥 Zetcom Client<br/>API integration]
        DataIngestion[⚙️ Data Ingestion Scripts<br/>Fetch & validation]
        DataTransformation[🔄 Data Transformation<br/>Clean & normalize]
        ChunkGeneration[📄 Chunk Generation<br/>Content segmentation]
        EmbeddingGeneration[🔢 Embedding Generation<br/>Vector creation]
    end

    %% Storage Layer
    subgraph "Data Storage"
        MongoDB[(🍃 MongoDB<br/>Authoritative data storage)]
        ArtworkCollection[(🎨 Artwork Collection<br/>4k+ artworks)]
        PersonCollection[(👥 Person Collection<br/>Artists & people)]

        Elasticsearch[(🔍 Elasticsearch<br/>Search & vector index)]
        ChunkIndex[(📄 KHZ-Chunks Index<br/>Searchable content)]
    end

    %% API Layer
    subgraph "API Processing Layer"
        ArtworkAPI[🎨 Artwork API<br/>CRUD operations]
        PersonAPI[👥 Person API<br/>Person queries]
        SearchAPI[🔍 Search API<br/>Hybrid search]
        RAGAPI[🧠 RAG API<br/>Q&A processing]
        ImageProxy[📸 Image Proxy<br/>Secure image access]
    end

    %% Business Logic
    subgraph "Business Logic Layer"
        DataMappers[📊 Data Mappers<br/>Raw to app models]
        SearchService[🔍 Search Service<br/>Unified search orchestration]
        SemanticSearch[🧠 Semantic Search<br/>RAG-based discovery]
        QueryUtils[⚙️ Query Utils<br/>Query analysis & strategy]
        SearchEngine[🔍 Search Engine<br/>Hybrid BM25 + Vector]
        RAGPipeline[🧠 RAG Pipeline<br/>Retrieval + Generation]
        ContextSelector[📋 Context Selector<br/>Relevance ranking]
        ResponseFormatter[📝 Response Formatter<br/>Citation & cleanup]
    end

    %% Frontend Layer
    subgraph "Frontend Data Flow"
        ReactQuery[⚡ React Query<br/>Client state management]
        ArtworkHooks[🎨 Artwork Hooks<br/>Data fetching hooks]
        PersonHooks[👥 Person Hooks<br/>Person data hooks]
        RAGHooks[🧠 RAG Hooks<br/>Chat interface hooks]
        CacheLayer[💾 Cache Layer<br/>Client-side caching]
    end

    %% UI Components
    subgraph "UI Components"
        ArtworkList[🎨 Artwork Components<br/>Grid, cards, detail views]
        PersonList[👥 Person Components<br/>List, detail views]
        ChatInterface[💬 Chat Interface<br/>Q&A components]
        FilterComponents[🔍 Filter Components<br/>Search & filter UI]
        ImageViewer[🖼️ Image Viewer<br/>IIIF high-res viewer]
    end

    %% Data Flow Connections

    %% Ingestion Flow
    ZetcomAPI --> ZetcomClient
    WikipediaAPI --> DataIngestion
    GNDAPI --> DataIngestion
    ULANAPI --> DataIngestion

    ZetcomClient --> DataIngestion
    DataIngestion --> DataTransformation
    DataTransformation --> MongoDB

    %% Collection Storage
    MongoDB --> ArtworkCollection
    MongoDB --> PersonCollection

    %% Chunk Processing Flow
    ArtworkCollection --> ChunkGeneration
    PersonCollection --> ChunkGeneration
    ChunkGeneration --> EmbeddingGeneration
    EmbeddingGeneration --> OpenAIAPI
    OpenAIAPI --> Elasticsearch
    Elasticsearch --> ChunkIndex

    %% API Processing Flow
    ArtworkCollection --> ArtworkAPI
    PersonCollection --> PersonAPI
    ChunkIndex --> SearchAPI
    ChunkIndex --> RAGAPI
    ZetcomAPI --> ImageProxy

    %% Business Logic Flow
    ArtworkAPI --> SearchService
    PersonAPI --> DataMappers
    SearchAPI --> SearchEngine
    RAGAPI --> RAGPipeline

    SearchService --> QueryUtils
    SearchService --> SemanticSearch
    SearchService --> DataMappers
    SemanticSearch --> SearchEngine
    SemanticSearch --> OpenAIAPI

    RAGPipeline --> ContextSelector
    RAGPipeline --> OpenAIAPI
    ContextSelector --> ResponseFormatter

    %% Frontend Data Flow
    DataMappers --> ReactQuery
    SearchEngine --> ReactQuery
    ResponseFormatter --> ReactQuery
    ImageProxy --> ReactQuery

    ReactQuery --> ArtworkHooks
    ReactQuery --> PersonHooks
    ReactQuery --> RAGHooks
    ReactQuery --> CacheLayer

    %% UI Data Binding
    ArtworkHooks --> ArtworkList
    PersonHooks --> PersonList
    RAGHooks --> ChatInterface
    ArtworkHooks --> FilterComponents
    PersonHooks --> FilterComponents
    ImageProxy --> ImageViewer

    %% Styling
    classDef external fill:#e1f5fe
    classDef ingestion fill:#e8f5e8
    classDef storage fill:#fff3e0
    classDef api fill:#f3e5f5
    classDef logic fill:#ffebee
    classDef frontend fill:#f1f8e9
    classDef ui fill:#e0f2f1

    class ZetcomAPI,WikipediaAPI,GNDAPI,ULANAPI,OpenAIAPI external
    class ZetcomClient,DataIngestion,DataTransformation,ChunkGeneration,EmbeddingGeneration ingestion
    class MongoDB,ArtworkCollection,PersonCollection,Elasticsearch,ChunkIndex storage
    class ArtworkAPI,PersonAPI,SearchAPI,RAGAPI,ImageProxy api
    class DataMappers,SearchService,SemanticSearch,QueryUtils,SearchEngine,RAGPipeline,ContextSelector,ResponseFormatter logic
    class ReactQuery,ArtworkHooks,PersonHooks,RAGHooks,CacheLayer frontend
    class ArtworkList,PersonList,ChatInterface,FilterComponents,ImageViewer ui
```

## Data Flow Patterns

### 1. Data Ingestion Flow

```
Zetcom API → Data Ingestion → Transformation → MongoDB Collections
External APIs → Content Enhancement → Chunk Generation → Elasticsearch
```

### 2. Search & Discovery Flow

```
User Query → Search Service → Query Analysis → Strategy Selection
├─ Simple Query → Direct Solr Search → Result Ranking → UI Display
└─ Complex Query → Semantic Search → RAG Discovery → Solr Retrieval → Result Ranking → UI Display
```

### 3. RAG Question-Answering Flow

```
User Question → Embedding → Context Retrieval → LLM Generation → Formatted Response
```

### 4. Image Delivery Flow

```
Image Request → Proxy Validation → Zetcom API → Image Stream → IIIF Viewer
```

### 5. Real-time Updates Flow

```
Data Changes → Background Processing → Index Updates → Cache Invalidation → UI Refresh
```

## Key Data Characteristics

### Volume & Scale

- **4,000+ artworks** in MongoDB collection
- **Hundreds of thousands** of searchable chunks in Elasticsearch
- **1536-dimensional vectors** for semantic search
- **Multiple languages** (German/English) with full localization

### Data Quality & Authority

- **Authoritative source** from Zetcom museum system
- **Enhanced metadata** from external authority files
- **Structured relationships** between artworks, persons, and concepts
- **Provenance tracking** with historical ownership data

### Performance Optimization

- **Client-side caching** with React Query for reduced API calls
- **Elasticsearch indexing** for sub-second search responses
- **Image proxy caching** for optimized media delivery
- **Incremental loading** with infinite scroll patterns

### Real-time Capabilities

- **Live search** with instant result updates
- **Streaming responses** for RAG question-answering
- **Dynamic filtering** with immediate UI feedback
- **Background sync** for data consistency

This data flow architecture ensures reliable, performant access to cultural heritage content while maintaining data
authority and supporting advanced AI-powered discovery features.

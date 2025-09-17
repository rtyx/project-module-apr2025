# Sequence Diagrams

This document contains sequence diagrams showing the flow of operations in the Gazing Head system.

## RAG Query Processing Sequence

```mermaid
sequenceDiagram
    participant User
    participant API as RAG API Endpoint
    participant QueryAnalyzer
    participant SearchEngine as Cultural Heritage Search Engine
    participant ES as Elasticsearch
    participant OpenAI as OpenAI Service
    participant RAGPipeline as Cultural Heritage RAG
    participant Validator as Cultural Content Validator
    participant CitationMgr as Citation Manager

    User->>+API: POST /api/en/rag/answer {q, lang, filters}

    Note over API: Request Validation & Processing
    API->>API: Validate request parameters
    API->>API: Apply rate limiting
    API->>API: Log query for analytics

    API->>+QueryAnalyzer: analyzeQuery(query, language)

    Note over QueryAnalyzer: Multi-aspect Query Analysis
    QueryAnalyzer->>QueryAnalyzer: detectIntent(query)
    QueryAnalyzer->>QueryAnalyzer: extractEntities(query, lang)
    QueryAnalyzer->>QueryAnalyzer: analyzeCulturalContext(query)
    QueryAnalyzer->>QueryAnalyzer: detectLanguage(query)
    QueryAnalyzer->>QueryAnalyzer: enhanceQuery(analysis)
    QueryAnalyzer-->>-API: AnalyzedQuery

    API->>+SearchEngine: hybridSearch(enhancedQuery, options)

    Note over SearchEngine: Parallel Search Execution
    par Lexical Search
        SearchEngine->>+ES: lexicalSearch(query, filters)
        ES->>ES: Multi-match query with cultural boosting
        ES->>ES: Apply BM25 scoring
        ES-->>-SearchEngine: Lexical Results
    and Vector Search
        SearchEngine->>+OpenAI: generateEmbedding(query)
        OpenAI-->>-SearchEngine: Query Embedding [1536 dims]
        SearchEngine->>+ES: vectorSearch(embedding, filters)
        ES->>ES: Script score with cosine similarity
        ES-->>-SearchEngine: Vector Results
    and Cultural Context Analysis
        SearchEngine->>SearchEngine: analyzeCulturalContext(query)
        SearchEngine->>SearchEngine: calculateCulturalBoosts()
    end

    Note over SearchEngine: Result Fusion & Post-processing
    SearchEngine->>SearchEngine: fuseSearchResults(lexical, vector, weights)
    SearchEngine->>SearchEngine: applyCulturalBoosts(results, context)
    SearchEngine->>SearchEngine: postProcessResults(results, query)
    SearchEngine-->>-API: SearchResult[]

    API->>+RAGPipeline: generateAnswer(analyzedQuery, searchResults)

    Note over RAGPipeline: Context Selection & Optimization
    RAGPipeline->>RAGPipeline: selectOptimalContext(results, query, options)
    RAGPipeline->>RAGPipeline: scoreResults(results, analyzedQuery)
    RAGPipeline->>RAGPipeline: ensureDiversity(context, threshold)
    RAGPipeline->>RAGPipeline: validateTokenBudget(context, maxTokens)

    Note over RAGPipeline: Culturally-Aware Response Generation
    RAGPipeline->>RAGPipeline: buildCulturalSystemPrompt(language)
    RAGPipeline->>RAGPipeline: buildUserPrompt(query, context, language)

    RAGPipeline->>+OpenAI: generateCompletion(systemPrompt, userPrompt)
    OpenAI->>OpenAI: Process with GPT-4o-mini
    OpenAI->>OpenAI: Apply cultural guidelines
    OpenAI-->>-RAGPipeline: LLMResponse

    Note over RAGPipeline: Response Validation & Enhancement
    par Validation Checks
        RAGPipeline->>+Validator: validateFactualAccuracy(response, context)
        Validator->>Validator: Cross-reference with sources
        Validator-->>-RAGPipeline: FactualValidation
    and Cultural Sensitivity Check
        RAGPipeline->>+Validator: assessCulturalSensitivity(response, context)
        Validator->>Validator: Bias detection algorithms
        Validator->>Validator: Cultural appropriateness check
        Validator-->>-RAGPipeline: SensitivityValidation
    and Citation Validation
        RAGPipeline->>+Validator: validateCitations(response, context)
        Validator->>Validator: Citation accuracy check
        Validator->>Validator: Source attribution validation
        Validator-->>-RAGPipeline: CitationValidation
    end

    RAGPipeline->>RAGPipeline: calculateOverallConfidence(validations)
    RAGPipeline->>RAGPipeline: enhanceResponse(response, validations)

    Note over RAGPipeline: Citation Generation & Formatting
    RAGPipeline->>+CitationMgr: generateCitations(context, response)
    CitationMgr->>CitationMgr: formatCitations(sources)
    CitationMgr->>CitationMgr: linkCitationsToContent(response, sources)
    CitationMgr-->>-RAGPipeline: FormattedCitations

    RAGPipeline-->>-API: ValidatedRagResponse

    Note over API: Final Response Processing
    API->>API: calculateProcessingTime()
    API->>API: logResponse(query, response, metrics)
    API->>API: formatFinalResponse(response, metadata)

    API-->>-User: {answer, sources, metadata}
```

## Hybrid Search Execution Sequence

```mermaid
sequenceDiagram
    participant Client
    participant SearchEngine as Cultural Heritage Search Engine
    participant LexicalStrategy as Lexical Search Strategy
    participant VectorStrategy as Vector Search Strategy
    participant ES as Elasticsearch
    participant OpenAI as OpenAI Embedding Service
    participant CulturalAnalyzer as Cultural Context Analyzer

    Client->>+SearchEngine: hybridSearch(query, options)

    Note over SearchEngine: Strategy Initialization & Context Analysis
    SearchEngine->>SearchEngine: validateOptions(options)
    SearchEngine->>+CulturalAnalyzer: analyze(query)
    CulturalAnalyzer->>CulturalAnalyzer: detectArtisticMovements(query)
    CulturalAnalyzer->>CulturalAnalyzer: detectTimePeriods(query)
    CulturalAnalyzer->>CulturalAnalyzer: detectGeographicRegions(query)
    CulturalAnalyzer->>CulturalAnalyzer: calculateCulturalRelevance(analysis)
    CulturalAnalyzer-->>-SearchEngine: CulturalContextAnalysis

    Note over SearchEngine: Parallel Search Strategy Execution
    par Lexical Search Path
        SearchEngine->>+LexicalStrategy: search(query, k, filters)
        LexicalStrategy->>LexicalStrategy: buildMultiMatchQuery(query)
        LexicalStrategy->>LexicalStrategy: applyFieldBoosting(query)
        LexicalStrategy->>LexicalStrategy: addCulturalBoosts(query, context)
        LexicalStrategy->>+ES: search(lexicalQuery)
        ES->>ES: Execute BM25 with cultural field boosting
        ES->>ES: Apply fuzzy matching for cultural terms
        ES->>ES: Score with movement/period/region boosts
        ES-->>-LexicalStrategy: Raw Lexical Results
        LexicalStrategy->>LexicalStrategy: processElasticsearchResults(results, 'lexical')
        LexicalStrategy-->>-SearchEngine: Processed Lexical Results
    and Vector Search Path
        SearchEngine->>+VectorStrategy: search(query, k, filters)
        VectorStrategy->>+OpenAI: generateEmbedding(query)
        OpenAI->>OpenAI: Process with text-embedding-3-small
        OpenAI->>OpenAI: Generate 1536-dimensional vector
        OpenAI-->>-VectorStrategy: Query Embedding
        VectorStrategy->>VectorStrategy: buildScriptScoreQuery(embedding)
        VectorStrategy->>+ES: search(vectorQuery)
        ES->>ES: Execute cosine similarity search
        ES->>ES: Apply vector index optimization (HNSW)
        ES->>ES: Filter by cultural context if specified
        ES-->>-VectorStrategy: Raw Vector Results
        VectorStrategy->>VectorStrategy: processElasticsearchResults(results, 'vector')
        VectorStrategy-->>-SearchEngine: Processed Vector Results
    end

    Note over SearchEngine: Cultural Context Enhancement
    SearchEngine->>SearchEngine: applyCulturalBoosts(lexicalResults, culturalContext)
    SearchEngine->>SearchEngine: applyCulturalBoosts(vectorResults, culturalContext)

    Note over SearchEngine: Advanced Result Fusion Algorithm
    SearchEngine->>SearchEngine: normalizeScores(lexicalResults)
    SearchEngine->>SearchEngine: normalizeScores(vectorResults)
    SearchEngine->>SearchEngine: calculateOptimalWeights(culturalContext)
    SearchEngine->>SearchEngine: fuseSearchResults(lexical, vector, weights)

    Note over SearchEngine: Score Fusion Details
    SearchEngine->>SearchEngine: createResultMap()
    SearchEngine->>SearchEngine: combineLexicalScores(results, lexicalWeight=0.3)
    SearchEngine->>SearchEngine: combineVectorScores(results, vectorWeight=0.7)
    SearchEngine->>SearchEngine: applyDiversityBoost(hybridResults, 0.1)
    SearchEngine->>SearchEngine: applyCulturalRelevanceBoost(results, context)

    Note over SearchEngine: Post-processing & Quality Enhancement
    SearchEngine->>SearchEngine: applyPriorityBoosting(results)
    SearchEngine->>SearchEngine: deduplicateResults(results)
    SearchEngine->>SearchEngine: applyRelevanceThreshold(results, 0.1)
    SearchEngine->>SearchEngine: limitResults(results, options.k)
    SearchEngine->>SearchEngine: addQueryMetadata(results, query, strategy)

    SearchEngine-->>-Client: Ranked SearchResult[]
```

## User Interaction Sequence for Artwork Detail

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant NextJS as Next.js App Router
    participant ArtworkAPI as Artwork API
    participant MongoDB
    participant ChatAPI as Chat API
    participant RAGSystem as RAG System
    participant IIIF as IIIF Image Server

    User->>+Browser: Navigate to /en/artworks/1492
    Browser->>+NextJS: GET /en/artworks/1492

    Note over NextJS: Server-Side Rendering (SSR)
    NextJS->>+ArtworkAPI: getArtwork(id: 1492)
    ArtworkAPI->>+MongoDB: findOne({_id: 1492})
    MongoDB-->>-ArtworkAPI: ArtworkDocument
    ArtworkAPI->>ArtworkAPI: populateRelatedData(artwork)
    ArtworkAPI->>ArtworkAPI: formatForDisplay(artwork, locale)
    ArtworkAPI-->>-NextJS: Formatted Artwork Data

    NextJS->>NextJS: generateArtworkDetailPage(artworkData)
    NextJS->>NextJS: generateMetadata(artwork)
    NextJS-->>-Browser: HTML Page + Hydration Data

    Note over Browser: Client-Side Hydration
    Browser->>Browser: React hydration
    Browser->>Browser: Initialize IIIF Viewer
    Browser->>Browser: Setup chat interface
    Browser-->>-User: Rendered Artwork Detail Page

    Note over User: User Interactions
    User->>+Browser: Click to zoom image
    Browser->>+IIIF: Request high-resolution tiles
    IIIF->>IIIF: Generate image pyramid tiles
    IIIF-->>-Browser: Image tiles (optimized)
    Browser->>Browser: Update IIIF viewer
    Browser-->>-User: High-resolution image view

    User->>+Browser: Ask question: "What style is this painting?"
    Browser->>+ChatAPI: POST /api/en/rag/answer
    Note over ChatAPI: Same RAG flow as previous diagram
    ChatAPI->>+RAGSystem: Process artwork-specific query
    RAGSystem->>RAGSystem: Include artwork context in search
    RAGSystem->>RAGSystem: Generate culturally-aware response
    RAGSystem-->>-ChatAPI: Generated answer with citations
    ChatAPI-->>-Browser: Chat response
    Browser->>Browser: Update chat interface
    Browser->>Browser: Display answer with source links
    Browser-->>-User: AI-generated answer about art style

    User->>+Browser: Click favorite button
    Browser->>Browser: Update local state
    Browser->>+NextJS: POST /api/user/favorites
    NextJS->>NextJS: Update user preferences
    NextJS-->>-Browser: Success confirmation
    Browser->>Browser: Show visual feedback
    Browser-->>-User: Artwork added to favorites
```

## System Startup and Initialization Sequence

```mermaid
sequenceDiagram
    participant Docker
    participant App as Next.js Application
    participant MongoDB
    participant ES as Elasticsearch
    participant OpenAI as OpenAI Service
    participant IndexBuilder as Index Builder

    Note over Docker: Container Orchestration Startup
    Docker->>+MongoDB: Start MongoDB container
    MongoDB->>MongoDB: Initialize database
    MongoDB->>MongoDB: Create collections and indexes
    MongoDB-->>-Docker: Ready

    Docker->>+ES: Start Elasticsearch container
    ES->>ES: Initialize cluster
    ES->>ES: Load custom analyzers
    ES->>ES: Create cultural heritage index
    ES-->>-Docker: Ready

    Docker->>+App: Start Next.js application

    Note over App: Application Initialization
    App->>App: Load environment configuration
    App->>App: Initialize service connections

    App->>+MongoDB: Test database connection
    MongoDB-->>-App: Connection confirmed

    App->>+ES: Test search cluster connection
    ES-->>-App: Connection confirmed

    App->>+OpenAI: Validate API key
    OpenAI-->>-App: Authentication confirmed

    Note over App: Index Validation and Building
    App->>+IndexBuilder: initializeIndexes()
    IndexBuilder->>+ES: Check index health
    ES-->>-IndexBuilder: Index status

    alt Index needs rebuilding
        IndexBuilder->>+MongoDB: Fetch all documents
        MongoDB-->>-IndexBuilder: Document stream

        loop For each document batch
            IndexBuilder->>IndexBuilder: Generate embeddings
            IndexBuilder->>IndexBuilder: Create chunks
            IndexBuilder->>+ES: Bulk index documents
            ES-->>-IndexBuilder: Index confirmation
        end

        IndexBuilder->>IndexBuilder: Optimize index
        IndexBuilder->>IndexBuilder: Warm up caches
    end

    IndexBuilder-->>-App: Index ready

    App->>App: Initialize rate limiters
    App->>App: Setup monitoring and logging
    App->>App: Start health check endpoints

    App-->>-Docker: Application ready

    Note over Docker: System Health Verification
    Docker->>App: Health check probe
    App->>MongoDB: Database health check
    App->>ES: Search health check
    App->>OpenAI: Service availability check
    App-->>Docker: All systems operational
```

These sequence diagrams illustrate the complex interactions and data flows within the Gazing Head system, showing how the various components coordinate to provide fast, accurate, and culturally-sensitive responses to user queries.

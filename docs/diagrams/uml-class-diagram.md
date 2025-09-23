# UML Class Diagram

This diagram shows the core classes and interfaces in the Gazing Head system with their relationships, methods, and
attributes.

```mermaid
classDiagram
    %% Core Domain Models
    class ArtworkDocument {
        -_id: ObjectId
        -zetcomId: string
        -title: LocalizedString
        -artist: ArtistReference
        -description: LocalizedString
        -culturalContext: CulturalContext
        -technical: TechnicalSpecification
        -provenance: ProvenanceRecord[]
        -exhibitions: ExhibitionRecord[]
        -imageData: ImageMetadata
        -indexingMetadata: IndexingInfo
        +getId(): string
        +getTitle(lang: Language): string
        +getDescription(lang: Language): string
        +getCulturalSignificance(): number
        +toCulturalChunks(): ChunkDoc[]
    }

    class ArtistDocument {
        -_id: ObjectId
        -name: string
        -alternativeNames: string[]
        -gndId?: string
        -ulanId?: string
        -wikidataId?: string
        -biography: LocalizedString
        -birthDate?: PartialDate
        -deathDate?: PartialDate
        -nationality: string[]
        -movements: string[]
        -artworks: ObjectId[]
        +getName(): string
        +getBiography(lang: Language): string
        +getArtworkCount(): number
        +isContemporary(): boolean
    }

    class ChunkDoc {
        -id: string
        -type: SourceType
        -sourceId: string | number
        -lang: Language
        -chunk: string
        -embedding?: number[]
        -priority: number
        -culturalContext: CulturalContext
        +getEmbedding(): number[]
        +calculatePriority(): number
        +formatForSearch(): string
    }

    %% Search Engine Classes
    class CulturalHeritageSearchEngine {
        -elasticsearchClient: Client
        -embeddingService: EmbeddingService
        -culturalAnalyzer: CulturalContextAnalyzer
        +hybridSearch(query: string, options: SearchOptions): Promise~SearchResult[]~
        +lexicalSearch(query: string, k: number, filters: SearchFilters): Promise~SearchResult[]~
        +vectorSearch(query: string, k: number, filters: SearchFilters): Promise~SearchResult[]~
        -fuseSearchResults(lexical: SearchResult[], vector: SearchResult[], weights: FusionWeights): SearchResult[]
        -applyCulturalBoosts(results: SearchResult[], context: CulturalContextAnalysis): void
        -postProcessResults(results: SearchResult[], query: string, options: SearchOptions): SearchResult[]
    }

    class SearchStrategy {
        <<interface>>
        +search(query: string, options: SearchOptions): Promise~SearchResult[]~
        +getName(): string
        +getOptimalWeights(): FusionWeights
    }

    class LexicalSearchStrategy {
        +search(query: string, options: SearchOptions): Promise~SearchResult[]~
        +getName(): string
        +getOptimalWeights(): FusionWeights
        -buildMultiMatchQuery(query: string): ElasticsearchQuery
        -applyFieldBoosting(query: string): FieldBoosts
    }

    class VectorSearchStrategy {
        -embeddingService: EmbeddingService
        +search(query: string, options: SearchOptions): Promise~SearchResult[]~
        +getName(): string
        +getOptimalWeights(): FusionWeights
        -generateQueryEmbedding(query: string): Promise~number[]~
        -buildScriptScoreQuery(embedding: number[]): ElasticsearchQuery
    }

    class HybridSearchStrategy {
        -lexicalStrategy: LexicalSearchStrategy
        -vectorStrategy: VectorSearchStrategy
        +search(query: string, options: SearchOptions): Promise~SearchResult[]~
        +getName(): string
        +getOptimalWeights(): FusionWeights
        -fuseResults(lexical: SearchResult[], vector: SearchResult[]): SearchResult[]
        -normalizeScores(results: SearchResult[]): SearchResult[]
        -applyDiversityBoosting(results: SearchResult[]): SearchResult[]
    }

    %% RAG Pipeline Classes
    class CulturalHeritageRAG {
        -searchEngine: CulturalHeritageSearchEngine
        -llmService: OpenAIService
        -citationManager: CitationManager
        -culturalValidator: CulturalContentValidator
        +generateAnswer(request: RagRequest): Promise~RagResponse~
        -analyzeQuery(query: string, lang: Language): Promise~AnalyzedQuery~
        -selectOptimalContext(results: SearchResult[], query: AnalyzedQuery, options: ContextSelectionOptions): Promise~SelectedContext[]~
        -generateCulturallyAwareResponse(query: AnalyzedQuery, context: SelectedContext[], lang: Language): Promise~LLMResponse~
        -validateAndEnhanceResponse(response: LLMResponse, context: SelectedContext[], query: AnalyzedQuery): Promise~ValidatedResponse~
    }

    class QueryAnalyzer {
        -entityExtractor: EntityExtractor
        -intentClassifier: IntentClassifier
        -languageDetector: LanguageDetector
        +analyzeQuery(query: string, lang: Language): Promise~AnalyzedQuery~
        -detectIntent(query: string): Promise~QueryIntent~
        -extractEntities(query: string, lang: Language): Promise~Entity[]~
        -analyzeCulturalContext(query: string): Promise~CulturalContextAnalysis~
        -assessQueryComplexity(query: string, entities: Entity[], intent: QueryIntent): ComplexityScore
    }

    class ContextSelector {
        +selectOptimalContext(results: SearchResult[], query: AnalyzedQuery, options: ContextSelectionOptions): Promise~SelectedContext[]~
        -calculateContextScore(result: SearchResult, query: AnalyzedQuery): number
        -estimateTokenCount(content: string): number
        -assessCulturalRelevance(result: SearchResult, query: AnalyzedQuery): number
        -ensureDiversity(results: SearchResult[], threshold: number): SearchResult[]
    }

    %% Service Classes
    class OpenAIService {
        -apiKey: string
        -baseURL: string
        -rateLimiter: RateLimiter
        +generateCompletion(request: CompletionRequest): Promise~CompletionResponse~
        +generateEmbedding(text: string): Promise~number[]~
        +generateEmbeddings(texts: string[]): Promise~number[][]~
        -handleRateLimit(error: Error): Promise~void~
        -retryWithBackoff(operation: Function, maxRetries: number): Promise~any~
    }

    class EmbeddingService {
        <<interface>>
        +generateEmbedding(text: string): Promise~number[]~
        +generateEmbeddings(texts: string[]): Promise~number[][]~
        +getDimensions(): number
        +getModel(): string
    }

    class OpenAIEmbeddingService {
        -openaiService: OpenAIService
        -cache: EmbeddingCache
        +generateEmbedding(text: string): Promise~number[]~
        +generateEmbeddings(texts: string[]): Promise~number[][]~
        +getDimensions(): number
        +getModel(): string
        -batchEmbeddings(texts: string[]): Promise~number[][]~
        -cacheEmbedding(text: string, embedding: number[]): void
    }

    class CulturalContextAnalyzer {
        -movementClassifier: MovementClassifier
        -periodDetector: PeriodDetector
        -regionClassifier: RegionClassifier
        +analyze(query: string): Promise~CulturalContextAnalysis~
        -detectArtisticMovements(query: string): Promise~string[]~
        -detectTimePeriods(query: string): Promise~string[]~
        -detectGeographicRegions(query: string): Promise~string[]~
        -calculateCulturalRelevance(analysis: CulturalContextAnalysis): number
    }

    class CulturalContentValidator {
        -biasDetector: BiasDetector
        -sensitivityChecker: SensitivityChecker
        -factChecker: FactChecker
        +assessSensitivity(content: string, context: CulturalContextAnalysis): Promise~ValidationResult~
        +validateFactualAccuracy(content: string, sources: SelectedContext[]): Promise~ValidationResult~
        +detectBias(content: string): Promise~BiasAnalysis~
        -checkCulturalMisrepresentation(content: string): Promise~boolean~
        -validateCitations(content: string, sources: SelectedContext[]): Promise~CitationValidation~
    }

    %% Data Transfer Objects
    class SearchResult {
        +id: string
        +type: SourceType
        +sourceId: string | number
        +title: string
        +content: string
        +score: number
        +culturalContext: CulturalContext
        +citation: Citation
        +searchMethod?: string
        +culturalRelevance?: number
    }

    class RagRequest {
        +q: string
        +lang?: Language
        +k?: number
        +filters?: SearchFilters
        +includeMetadata?: boolean
    }

    class RagResponse {
        +answer: string
        +sources: SearchResult[]
        +metadata?: RagMetadata
    }

    class AnalyzedQuery {
        +originalQuery: string
        +enhancedQuery: string
        +intent: QueryIntent
        +entities: Entity[]
        +culturalContext: CulturalContextAnalysis
        +language: Language
        +complexity: ComplexityScore
    }

    %% Relationships
    ArtworkDocument "1" -- "0..*" ChunkDoc : "generates"
    ArtistDocument "1" -- "0..*" ChunkDoc : "generates"
    ArtworkDocument "0..*" -- "1" ArtistDocument : "created by"

    CulturalHeritageSearchEngine o-- SearchStrategy : "uses"
    SearchStrategy <|.. LexicalSearchStrategy
    SearchStrategy <|.. VectorSearchStrategy
    SearchStrategy <|.. HybridSearchStrategy

    HybridSearchStrategy *-- LexicalSearchStrategy
    HybridSearchStrategy *-- VectorSearchStrategy

    CulturalHeritageRAG *-- CulturalHeritageSearchEngine
    CulturalHeritageRAG *-- OpenAIService
    CulturalHeritageRAG *-- CulturalContentValidator
    CulturalHeritageRAG o-- QueryAnalyzer
    CulturalHeritageRAG o-- ContextSelector

    CulturalHeritageSearchEngine o-- EmbeddingService
    CulturalHeritageSearchEngine o-- CulturalContextAnalyzer

    EmbeddingService <|.. OpenAIEmbeddingService
    OpenAIEmbeddingService *-- OpenAIService

    VectorSearchStrategy o-- EmbeddingService
    QueryAnalyzer o-- CulturalContextAnalyzer

    CulturalHeritageRAG ..> RagRequest : "receives"
    CulturalHeritageRAG ..> RagResponse : "produces"
    QueryAnalyzer ..> AnalyzedQuery : "produces"
    CulturalHeritageSearchEngine ..> SearchResult : "produces"

    %% Styling
    classDef domainModel fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef searchEngine fill:#e8f5e8,stroke:#2e7d32,stroke-width:2px
    classDef ragPipeline fill:#fff3e0,stroke:#ef6c00,stroke-width:2px
    classDef service fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
    classDef dto fill:#ffebee,stroke:#c62828,stroke-width:2px
    classDef interface fill:#f1f8e9,stroke:#558b2f,stroke-width:2px

    class ArtworkDocument domainModel
    class ArtistDocument domainModel
    class ChunkDoc domainModel
    class CulturalHeritageSearchEngine searchEngine
    class LexicalSearchStrategy searchEngine
    class VectorSearchStrategy searchEngine
    class HybridSearchStrategy searchEngine
    class CulturalHeritageRAG ragPipeline
    class QueryAnalyzer ragPipeline
    class ContextSelector ragPipeline
    class OpenAIService service
    class OpenAIEmbeddingService service
    class CulturalContextAnalyzer service
    class CulturalContentValidator service
    class SearchResult dto
    class RagRequest dto
    class RagResponse dto
    class AnalyzedQuery dto
    class SearchStrategy interface
    class EmbeddingService interface
```

## Class Diagram Overview

### Domain Model Layer

- **ArtworkDocument & ArtistDocument**: Core entity models representing museum collection items
- **ChunkDoc**: Processed content units optimized for search and retrieval

### Search Engine Layer

- **CulturalHeritageSearchEngine**: Main search orchestrator implementing hybrid search
- **Strategy Pattern Implementation**: Pluggable search algorithms (Lexical, Vector, Hybrid)

### RAG Pipeline Layer

- **CulturalHeritageRAG**: Main RAG orchestrator coordinating query processing and response generation
- **QueryAnalyzer**: Specialized query understanding for cultural heritage content
- **ContextSelector**: Intelligent context selection optimized for museum content

### Service Layer

- **OpenAIService**: External AI service integration with rate limiting and error handling
- **EmbeddingService**: Abstraction for embedding generation with caching
- **CulturalContextAnalyzer**: Domain-specific cultural context detection
- **CulturalContentValidator**: Content validation for cultural sensitivity and accuracy

### Design Patterns Used

1. **Strategy Pattern**: Multiple search algorithms with runtime selection
2. **Factory Pattern**: Service instantiation based on configuration
3. **Observer Pattern**: Event handling for search analytics
4. **Decorator Pattern**: Search result enhancement and filtering
5. **Template Method**: Common processing pipeline with specialized steps
6. **Dependency Injection**: Service composition for testability

This architecture provides separation of concerns, testability, and extensibility while maintaining performance for
real-time cultural heritage search applications.

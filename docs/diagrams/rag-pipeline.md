# RAG Pipeline Flow Diagram

This diagram shows the complete RAG (Retrieval-Augmented Generation) pipeline implementation based on the actual codebase.

```mermaid
flowchart TD
    %% User Input
    UserQuery[👤 User Query<br/>Natural Language Question]

    %% Language Detection
    LangDetect[🌐 Language Detection<br/>German/English]

    %% Query Processing
    subgraph "Query Processing"
        QueryParse[📝 Query Parsing<br/>Extract filters & scope]
        EmbedGen[🔢 Embedding Generation<br/>OpenAI text-embedding-3-small]
    end

    %% Hybrid Search
    subgraph "Hybrid Search in Elasticsearch"
        LexicalSearch[📚 Lexical Search<br/>BM25 + Multi-field matching]
        VectorSearch[🎯 Vector Search<br/>KNN + Cosine similarity]
        ScoreMerge[⚖️ Score Merging<br/>Weighted combination]
    end

    %% Context Selection
    subgraph "Context Selection"
        RelevanceScore[📊 Relevance Scoring<br/>Priority + Section boost]
        ContextFilter[🎛️ Context Filtering<br/>Token limits & deduplication]
        ContextRank[📈 Context Ranking<br/>Final selection]
    end

    %% Response Generation
    subgraph "Response Generation"
        PromptBuild[📋 Prompt Construction<br/>System + Context + Query]
        LLMCall[🤖 LLM Generation<br/>OpenAI GPT-4o-mini]
        ResponseFormat[📄 Response Formatting<br/>Citations + cleanup]
    end

    %% Data Sources
    subgraph "Data Sources"
        ArtworkChunks[(🎨 Artwork Chunks<br/>Descriptions, Facts, Provenance)]
        PersonChunks[(👥 Person Chunks<br/>Biographies, Works)]
        ExternalChunks[(🌐 External Chunks<br/>Wikipedia, GND, ULAN)]
    end

    %% Output
    FinalResponse[✅ Final Response<br/>Answer + Sources + Citations]

    %% Flow Connections
    UserQuery --> LangDetect
    LangDetect --> QueryParse
    QueryParse --> EmbedGen

    %% Parallel search execution
    EmbedGen --> LexicalSearch
    EmbedGen --> VectorSearch

    %% Search execution
    LexicalSearch --> ArtworkChunks
    LexicalSearch --> PersonChunks
    LexicalSearch --> ExternalChunks

    VectorSearch --> ArtworkChunks
    VectorSearch --> PersonChunks
    VectorSearch --> ExternalChunks

    %% Score merging
    LexicalSearch --> ScoreMerge
    VectorSearch --> ScoreMerge

    %% Context processing
    ScoreMerge --> RelevanceScore
    RelevanceScore --> ContextFilter
    ContextFilter --> ContextRank

    %% Response generation
    ContextRank --> PromptBuild
    PromptBuild --> LLMCall
    LLMCall --> ResponseFormat
    ResponseFormat --> FinalResponse

    %% Styling
    classDef input fill:#e1f5fe
    classDef process fill:#e8f5e8
    classDef search fill:#fff3e0
    classDef context fill:#f3e5f5
    classDef generation fill:#ffebee
    classDef data fill:#f1f8e9
    classDef output fill:#e0f2f1

    class UserQuery,LangDetect input
    class QueryParse,EmbedGen process
    class LexicalSearch,VectorSearch,ScoreMerge search
    class RelevanceScore,ContextFilter,ContextRank context
    class PromptBuild,LLMCall,ResponseFormat generation
    class ArtworkChunks,PersonChunks,ExternalChunks data
    class FinalResponse output
```

## RAG Pipeline Details

### Query Processing Phase

1. **Language Detection**: Automatically detects German or English input
2. **Query Parsing**: Extracts filters, scope, and parameters from the request
3. **Embedding Generation**: Creates vector embeddings using OpenAI's text-embedding-3-small model

### Hybrid Search Phase

The system performs two types of search in parallel:

#### Lexical Search (BM25)

- Uses Elasticsearch's BM25 algorithm
- Multi-field matching across `chunk`, `title`, `categories`, `systematics`
- Section-based boosting (overview: 1.5x, description: 1.3x, provenance: 1.0x)
- Priority-based ranking using rank_feature queries

#### Vector Search (KNN)

- Cosine similarity search using dense vectors
- Dynamic candidate selection (k _ 6 to k _ 12 candidates)
- Filter application during vector search for efficiency

### Context Selection Phase

1. **Relevance Scoring**: Combines search scores with section priorities and boosts
2. **Context Filtering**: Applies token limits and removes duplicates
3. **Context Ranking**: Final selection of most relevant chunks for prompt

### Response Generation Phase

1. **Prompt Construction**: Builds system prompt with selected context and user query
2. **LLM Generation**: Calls OpenAI GPT-4o-mini for response generation
3. **Response Formatting**: Adds proper citations and source references

## Chunk Types and Priorities

The system processes different types of content chunks:

- **Artwork Chunks**: Descriptions, technical facts, provenance information
- **Person Chunks**: Biographical information, works, relationships
- **External Chunks**: Wikipedia articles, authority file data (GND, ULAN)

Each chunk type has specific priority levels and section-based boosting factors to ensure relevant content surfaces first in search results.

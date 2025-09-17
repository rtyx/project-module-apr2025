# Database Schema Diagram

This diagram shows the database schemas for both MongoDB collections and Elasticsearch indices based on the actual data models.

```mermaid
erDiagram
    %% MongoDB Collections
    ARTWORK {
        number id PK
        boolean onView
        string title
        string titleFurther
        string titleDate
        string date
        string dateSort
        string personSort
        string briefDescription
        string briefDescriptionSource
        string materialTechnique
        string dimensions
        string creditline
        string inscription
        string inscriptionsMarks
        string editionNumber
        string edition
        string objectNumber
        string acquisitionYear
        string literature
        string currentLocationLabel
        object currentLocation
        boolean recentAcquisition
        string personListLabel
        string personList
        string personMasonry
        boolean multiplePersons
        string duration
        string objectWorksCount
        string personWorksCount
        string provenanceWithoutDate
        string aboutProvenance
        string provenanceCategory
        string provenancePlaceholder
        boolean provenanceInternetPublic
        string provenanceLit
        string encodedId
        string otherNumber
        string bernerAmpel
        number locationCount
        string lastModified
        object multimediaRef
        object multimediaMainImageRef
        object personRef
        object personMultipleRef
        array contentDescription
        object objectARef
        object objectBRef
        array ownership
        object objectGroupRef
        array ownershipStatus
    }

    PERSON {
        number id PK
        string lastModified
        string name
        string nameSort
        string firstName
        string lastName
        string dates
        number birthYear
        number deathYear
        string birthDate
        string deathDate
        string birthPlace
        string deathPlace
        string biography
        string nationality
        string profession
        string title
        string gndLink
        array externalUrls
        object artworksRef
        object personsRef
    }

    %% Elasticsearch Index Schema
    CHUNK_DOCUMENT {
        string id PK
        string type "artwork | person | external"
        variant sourceId "number | string"
        string lang "en | de"
        string chunk "Full text content"
        number tokens "Token count"
        string title "Document title"
        string yearFrom "Year for sorting"
        boolean onView "Display status"
        string personSort "Person sorting key"
        array personIds "Related person IDs"
        array categories "Content categories"
        array systematics "Classification terms"
        string section "Content section type"
        array entities "Extracted entities"
        string currentLocation "Current location"
        string creditline "Credit line"
        string materialTechnique "Materials and technique"
        string dimensions "Physical dimensions"
        string date "Creation date"
        string titleDate "Title with date"
        array embedding "Vector embedding (1536 dims)"
        number priority "Search priority (1-5)"
        string sourceType "wikipedia | gnd | ulan | other"
        string sourceUrl "External source URL"
        date extractedAt "Extraction timestamp"
    }

    %% Relationships
    ARTWORK ||--o{ CHUNK_DOCUMENT : "generates chunks"
    PERSON ||--o{ CHUNK_DOCUMENT : "generates chunks"
    ARTWORK }o--|| PERSON : "created by"
    PERSON ||--o{ PERSON : "related to"
```

## Database Architecture Details

### MongoDB Collections

The system uses MongoDB for storing authoritative museum collection data with two main collections:

#### Artwork Collection

- **Primary storage** for artwork metadata from Zetcom museum system
- **Complex nested structure** with references to persons, multimedia, and related objects
- **Rich metadata** including provenance, ownership history, and technical details
- **Reference fields** linking to persons, object groups, and multimedia

#### Person Collection

- **Artist and person information** including biographical data
- **Reference arrays** linking to related artworks and other persons
- **External authority links** (GND, ULAN) for scholarly integration
- **Flexible name fields** supporting various cultural naming conventions

### Elasticsearch Index

The `khz-chunks` index stores processed document chunks optimized for hybrid search:

#### Chunk Document Structure

- **Multi-source content** from artworks, persons, and external sources
- **Vector embeddings** (1536-dimensional) for semantic search
- **Section-based organization** with priority and boost factors
- **Multilingual support** with language-specific processing
- **Entity extraction** for improved contextual search

#### Search Optimization Features

- **Dense vector fields** with cosine similarity for semantic search
- **Text analysis** with custom analyzers for cultural heritage content
- **Rank features** for priority-based scoring
- **Multilingual indexing** with language-specific processing

## Data Transformation Flow

```mermaid
flowchart LR
    subgraph "Source Data"
        ZetcomAPI[🏛️ Zetcom API<br/>Raw JSON]
        WikiAPI[🌐 Wikipedia API<br/>External content]
    end

    subgraph "Processing"
        Ingest[📥 Data Ingestion<br/>Transform & validate]
        ChunkBuilder[📄 Chunk Builder<br/>Content segmentation]
        Embedder[🔢 Embedding Generator<br/>Vector creation]
    end

    subgraph "Storage"
        MongoDB[(🍃 MongoDB<br/>Authoritative data)]
        Elasticsearch[(🔍 Elasticsearch<br/>Search index)]
    end

    ZetcomAPI --> Ingest
    WikiAPI --> Ingest
    Ingest --> MongoDB
    MongoDB --> ChunkBuilder
    ChunkBuilder --> Embedder
    Embedder --> Elasticsearch

    classDef source fill:#e1f5fe
    classDef process fill:#e8f5e8
    classDef storage fill:#ffebee

    class ZetcomAPI,WikiAPI source
    class Ingest,ChunkBuilder,Embedder process
    class MongoDB,Elasticsearch storage
```

## Section Types and Priorities

The chunk documents are organized by section types with different priorities:

| Section               | Description          | Priority | Boost Factor |
| --------------------- | -------------------- | -------- | ------------ |
| `overview`            | Primary description  | 3        | 1.8x         |
| `description`         | Detailed content     | 2        | 1.5x         |
| `facts-physical`      | Physical attributes  | 2        | 1.2x         |
| `facts-collection`    | Collection info      | 2        | 1.0x         |
| `provenance-timeline` | Ownership history    | 2        | 1.4x         |
| `provenance-actors`   | People involved      | 2        | 1.4x         |
| `literature`          | Scholarly references | 1        | 1.0x         |
| `bio`                 | Person biography     | 2        | 1.3x         |

This multi-layered architecture ensures both authoritative data preservation in MongoDB and optimized search performance through Elasticsearch's specialized indices.

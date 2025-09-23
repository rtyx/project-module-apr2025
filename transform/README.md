# Transform Directory

This directory contains the data transformation pipeline that converts raw museum collection data into structured,
searchable document chunks for the RAG system.

## Structure

- **`builders/`** - Document building modules for different content types
- **`fixtures/`** - Test data and sample documents for development
- **`__snapshots__/`** - Jest snapshot test files
- **`chunk.ts`** - Text chunking utilities and algorithms
- **`config.ts`** - Configuration constants and parameters
- **`types.ts`** - Core TypeScript type definitions

## Core Components

### Document Builders (`builders/`)

#### `artwork-document.ts`

Transforms artwork data into searchable chunks:

- **Section Processing**: Facts (physical, identifiers, collection, classification), descriptions, provenance,
  literature
- **Entity Extraction**: Identifies people, places, and institutions from provenance data
- **Multilingual Support**: Handles German and English content appropriately
- **Semantic Chunking**: Creates focused chunks for different aspects of artworks

#### `person-document.ts`

Processes person/artist data:

- **Biographical Information**: Life dates, places, relationships
- **Career Details**: Education, exhibitions, movements
- **Associated Works**: Connections to artworks in collection
- **External Sources**: Integration with Wikipedia and authority files

#### `external-document.ts`

Handles external data sources:

- **Wikipedia Integration**: Biographical content and structured data
- **Authority Files**: GND, ULAN, and other cultural heritage databases
- **URL Extraction**: Source tracking and attribution
- **Content Validation**: Quality checks for external content

#### Section Processors

Specialized processors for specific content types:

- **Provenance Processing**: Ownership history and entity extraction
- **Classification Data**: Categories, movements, techniques
- **Physical Characteristics**: Dimensions, materials, dates

### Core Utilities

#### `chunk.ts`

Text chunking algorithms and utilities:

- **Intelligent Splitting**: Context-aware text segmentation
- **Overlap Management**: Maintains continuity across chunks
- **Size Optimization**: Balances chunk size with semantic coherence

#### `config.ts`

Configuration management:

- **Chunk Parameters**: Size, overlap, and splitting settings
- **Priority Levels**: Search ranking and importance weights
- **Processing Limits**: Performance and quality constraints

#### `types.ts`

Comprehensive type definitions:

- **Processing Results**: Success/failure patterns with error handling
- **Section Interfaces**: Structured representations of content areas
- **Document Schemas**: Input and output data formats

## Key Features

### Semantic Organization

- **Section-based Chunking**: Groups related content for better retrieval
- **Priority Weighting**: Important content gets higher search rankings
- **Entity Recognition**: Identifies and links people, places, institutions

### Quality Assurance

- **Content Validation**: Ensures data integrity and completeness
- **Duplicate Removal**: Eliminates redundant information
- **Error Handling**: Graceful degradation with detailed logging

### Performance Optimization

- **Efficient Chunking**: Minimizes processing overhead
- **Caching Support**: Enables reuse of processed content
- **Batch Processing**: Handles large datasets efficiently

### Multilingual Support

- **Language Detection**: Automatic language identification
- **Localized Processing**: Language-specific text handling
- **Cross-reference Linking**: Connects related content across languages

## Processing Pipeline

1. **Input Validation**: Raw data structure and content validation
2. **Section Extraction**: Decompose complex objects into semantic sections
3. **Text Processing**: Clean, normalize, and prepare text content
4. **Entity Extraction**: Identify and extract named entities
5. **Chunk Generation**: Create optimally-sized searchable chunks
6. **Priority Assignment**: Weight chunks by importance and relevance
7. **Optimization**: Remove duplicates and sort by significance
8. **Output Generation**: Format for RAG system consumption

## Testing

Comprehensive test coverage includes:

- **Unit Tests**: Individual function and module testing
- **Integration Tests**: End-to-end pipeline validation
- **Snapshot Tests**: Output format stability verification
- **Fixture Tests**: Real data processing validation

This transformation pipeline ensures that raw museum data becomes highly searchable, semantically organized, and
optimized for the RAG system's question-answering capabilities.

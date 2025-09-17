# Gazing Head - System Diagrams

This directory contains comprehensive Mermaid diagrams documenting the Gazing Head system architecture and implementation based on actual codebase analysis.

## Available Diagrams

### 🏗️ [System Architecture](./system-architecture.md)

High-level overview of the complete system architecture showing the relationship between frontend, API, business logic, and data layers. Includes infrastructure components and external service integrations.

**Key Features:**

- Next.js 15 with App Router architecture
- MongoDB and Elasticsearch hybrid data storage
- RAG pipeline integration with OpenAI services
- Docker-based infrastructure setup

### 🧠 [RAG Pipeline Flow](./rag-pipeline.md)

Detailed flow diagram of the Retrieval-Augmented Generation system showing query processing, hybrid search, context selection, and response generation phases.

**Key Features:**

- Parallel lexical and vector search execution
- Dynamic context selection with relevance scoring
- Multi-language support (German/English)
- Citation and source attribution system

### 🔌 [API Routes & Data Flow](./api-routes.md)

Complete API route structure following Next.js App Router conventions with internationalization support. Shows request flow patterns and service layer interactions.

**Key Features:**

- Language-specific routes (`/api/[lang]/`)
- RESTful resource endpoints
- Image proxy for secure media access
- Comprehensive error handling patterns

### 🗄️ [Database Schema](./database-schema.md)

Entity relationship diagram showing MongoDB collections and Elasticsearch index structures with detailed field mappings and data transformation flows.

**Key Features:**

- Complex artwork and person data models
- Elasticsearch chunk document optimization
- Vector embedding storage (1536 dimensions)
- Multi-source content integration (museum + external)

### ⚛️ [Component Hierarchy](./component-hierarchy.md)

React component structure following Next.js App Router patterns with clear separation between layout, page, and reusable components.

**Key Features:**

- Nested layout architecture
- Infinite scroll implementations
- Chat interface components
- Filter and search UI components

### 🔄 [Data Flow](./data-flow.md)

End-to-end data flow from external sources through processing layers to user interfaces, showing how information moves through the system.

**Key Features:**

- External API integrations (Zetcom, Wikipedia, Authority files)
- Data transformation and chunk generation
- Real-time search and caching strategies
- Client-side state management with React Query

## Architecture Highlights

### Modern Technology Stack

- **Frontend**: Next.js 15, React 19, Mantine UI
- **Backend**: Node.js with TypeScript
- **Databases**: MongoDB (authoritative data) + Elasticsearch (search index)
- **AI Services**: OpenAI GPT-4o-mini and text-embedding-3-small
- **Infrastructure**: Docker Compose with monitoring tools

### Scalability Features

- Hybrid search architecture (BM25 + vector similarity)
- Infinite scroll with virtualization
- Client-side caching and state management
- Horizontal scaling support through containerization

### Cultural Heritage Specific

- IIIF image viewer integration for high-resolution artwork viewing
- Multilingual content support with cultural context preservation
- Museum collection management system integration (Zetcom)
- Authority file integration (GND, ULAN) for scholarly accuracy

### AI-Powered Features

- Natural language question answering about artworks and artists
- Semantic search across collection metadata
- Context-aware response generation with proper citations
- Multilingual AI processing supporting German and English

## Usage

These diagrams are created using Mermaid syntax and can be viewed in:

- GitHub (native Mermaid support)
- VS Code with Mermaid extensions
- Online Mermaid editors
- Documentation sites with Mermaid plugins

Each diagram includes detailed explanations of the components and data flows to provide comprehensive system understanding for developers, stakeholders, and documentation purposes.

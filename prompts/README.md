# Prompts Directory

This directory contains prompt engineering utilities and templates for the RAG (Retrieval-Augmented Generation) system
that powers the museum assistant chatbot.

## Structure

- **`index.ts`** - Core prompt generation and context formatting utilities

## Key Components

### System Prompt Generation

The `systemPrompt()` function creates sophisticated instructions for the LLM to act as a museum assistant:

- **Contextual Awareness**: Adapts based on current artwork or person being viewed
- **Multilingual Support**: Generates prompts in German or English
- **Source Attribution**: Enforces citation requirements for factual claims
- **Response Guidelines**: Defines conversation flow and answer formats

### Context Document Processing

The `ContextDoc` interface and `formatContext()` function handle information retrieval:

- **Document Types**: Supports artwork, person, and external source documents
- **Metadata Handling**: Tracks provenance, exhibitions, and source attribution
- **Citation Mapping**: Creates numbered references for source transparency
- **Content Grouping**: Consolidates related information by source and language

### Question Processing

Utilities for handling user queries:

- **Sanitization**: Cleans and normalizes user input
- **Context Integration**: Combines user questions with retrieved information
- **Prompt Construction**: Formats final prompts for LLM consumption

## Key Features

### Intelligent Source Differentiation

- **Artwork-Specific Questions**: Uses only verified collection data
- **General Artist Questions**: Allows external biographical sources
- **Relationship Context**: Highlights connections when viewing specific pieces

### Response Quality Controls

- **Concise Answers**: Enforces brevity for simple factual queries
- **Citation Requirements**: Mandates source attribution for all claims
- **Fallback Handling**: Provides graceful responses for missing information
- **Translation Support**: Handles multilingual content appropriately

### Conversation Management

- **Greeting Handling**: Warm welcome responses
- **Context Switching**: Adapts when users move between artworks/artists
- **Error Recovery**: Clear messaging when information is unavailable

This system enables the museum chatbot to provide accurate, contextual, and well-sourced information about the Kunsthaus
Zürich collection while maintaining conversational quality and user engagement.

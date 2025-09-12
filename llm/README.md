# LLM Directory

This directory contains the Language Model (LLM) integration client for the application.

## Structure

- **`client.ts`** - OpenAI API client for chat completions

## Features

### LLM Client

The `chatComplete` function provides a standardized interface for interacting with OpenAI's chat completion API:

- **Flexible Model Selection**: Configurable via options or environment variables
- **Message History**: Supports conversation context with system and user messages
- **Configurable Parameters**: Temperature, max tokens, and model selection
- **Error Handling**: Proper error handling for API failures

### Configuration Options

**Environment Variables:**

- `OPENAI_API_KEY` - Required for API authentication
- `LLM_MODEL` - Default model (fallback: 'gpt-4o-mini')
- `LLM_MAX_OUTPUT_TOKENS` - Default max tokens (fallback: 512)

**Runtime Options:**

- `model` - Override default model
- `max_output_tokens` - Override token limit
- `temperature` - Control response randomness (default: 0.2)

### Usage

```typescript
import { chatComplete } from './client';

const response = await chatComplete(
  [
    { role: 'system', content: 'You are a helpful assistant.' },
    { role: 'user', content: 'Hello!' },
  ],
  {
    model: 'gpt-4o',
    temperature: 0.7,
    max_output_tokens: 1000,
  }
);
```

This client is designed to support the RAG (Retrieval-Augmented Generation) system and other LLM-powered features in the application.

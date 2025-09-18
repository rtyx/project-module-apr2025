import '@testing-library/jest-dom';
import 'dotenv/config';

// Add TextEncoder polyfill for Node.js environment
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Add ReadableStream polyfill
const {
  ReadableStream,
  WritableStream,
  TransformStream,
} = require('stream/web');
global.ReadableStream = ReadableStream;
global.WritableStream = WritableStream;
global.TransformStream = TransformStream;

// Add global mocks for Node.js APIs
global.console = {
  ...console,
  // Uncomment to ignore console.log in tests
  // log: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};

global.fetch = jest.fn();
global.Buffer = Buffer;
// Do not mock Node timers; some libraries (e.g., Elasticsearch client)
// rely on timer handles supporting .unref().

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    };
  },
  useSearchParams() {
    return new URLSearchParams();
  },
  usePathname() {
    return '/';
  },
}));

// Ensure Elasticsearch client is mocked before any tests import modules that depend on it
jest.mock('@elastic/elasticsearch', () => ({
  Client: jest.fn(),
}));

// Mock LangChain text splitter
jest.mock('langchain/text_splitter', () => ({
  RecursiveCharacterTextSplitter: jest.fn().mockImplementation(() => ({
    splitText: jest.fn(async text => [text]),
    splitDocuments: jest.fn(async docs => docs),
  })),
}));

// Mock LangChain OpenAI classes for tests
jest.mock('@langchain/openai', () => {
  const ChatOpenAI = jest.fn().mockImplementation(() => ({
    invoke: jest
      .fn()
      .mockResolvedValue({ content: 'Mocked response from ChatOpenAI' }),
    pipe: jest.fn().mockReturnThis(),
    bind: jest.fn().mockReturnThis(),
  }));
  const OpenAIEmbeddings = jest.fn().mockImplementation(() => ({
    embedQuery: jest.fn().mockResolvedValue(new Array(1536).fill(0.1)),
    embedDocuments: jest.fn().mockResolvedValue([new Array(1536).fill(0.1)]),
  }));
  return { ChatOpenAI, OpenAIEmbeddings };
});

// Lightweight mocks for LangChain core to avoid loading heavy tracer/runtime
jest.mock('@langchain/core/prompts', () => {
  const ChatPromptTemplate = {
    fromMessages: jest.fn(() => ({
      pipe: jest.fn().mockImplementation(llm => llm),
    })),
  };
  const SystemMessagePromptTemplate = {
    fromTemplate: jest.fn(t => t),
  };
  const HumanMessagePromptTemplate = {
    fromTemplate: jest.fn(t => t),
  };
  return {
    ChatPromptTemplate,
    HumanMessagePromptTemplate,
    SystemMessagePromptTemplate,
  };
});

jest.mock('@langchain/core/runnables', () => {
  class RunnableWithMessageHistory {
    constructor() {}
    invoke = jest.fn(async () => ({
      content: 'Mocked response from runnable with history',
    }));
  }
  return { RunnableWithMessageHistory };
});

jest.mock('@langchain/core/chat_history', () => ({
  InMemoryChatMessageHistory: class {
    constructor() {
      this.messages = [];
    }
    addMessage() {}
    getMessages() {
      return this.messages;
    }
    clear() {
      this.messages = [];
    }
  },
}));

jest.mock('@langchain/core/documents', () => ({
  Document: class {
    constructor({ pageContent, metadata }) {
      this.pageContent = pageContent;
      this.metadata = metadata || {};
    }
  },
}));

# Evaluation Framework

This directory contains a comprehensive evaluation framework for the RAG system, designed to measure search quality, performance, and cultural heritage accuracy across multiple dimensions.

## Directory Structure

```
evaluation/
├── index.ts                          # Main entry point - re-exports all evaluation modules
├── ndcg/                             # Search Quality Evaluation
│   ├── ndcg.ts                      # Core NDCG@5 evaluation functions
│   ├── generate-report.mjs          # Markdown report generator
│   ├── judgments.json               # Manual relevance judgments
│   ├── ndcg-evaluation-results.json # Latest evaluation results (overwritten)
│   └── ndcg-performance-report.md   # Generated performance report
├── k6/                              # Performance Testing
│   ├── k6-api-test.ts              # k6 load testing suite
│   ├── generate-report.mjs          # Markdown report generator
│   ├── k6-results.json             # Performance test results
│   ├── k6-summary.json             # Performance test summary
│   └── k6-performance-report.md    # Generated performance report
├── comprehensive-conversation-tests.mjs # Conversational RAG testing
├── conversational-rag-test-report.md   # Generated conversation test report
├── rag-queries.json                 # Test queries for evaluation
├── test-results.txt                 # Raw test results
└── README.md                        # This file
```

## Evaluation Types

### 1. Search Quality Evaluation (NDCG Module)

**Purpose**: Measure search result relevance and accuracy using NDCG@5 scoring

**Key Features**:

- NDCG@5 scoring with manual relevance judgments
- Baseline comparison between search methods (hybrid, lexical, vector)
- Comprehensive performance analysis and reporting
- 10 curated test queries across different search scenarios

**Quick Start**:

```bash
# Run NDCG evaluation and generate report
pnpm eval:ndcg:report

# Run evaluation only
pnpm eval:ndcg
```

**Documentation**: See [`ndcg/README.md`](ndcg/README.md) for detailed usage, benchmarks, and troubleshooting.

**Programmatic Usage**:

```typescript
import { runComprehensiveEvaluation, loadEvaluationData } from './evaluation';

// Load evaluation data
const { queries, judgments } = await loadEvaluationData();

// Run comprehensive evaluation
const results = await runComprehensiveEvaluation(queries, judgments);
```

### 2. Performance Testing (k6 Module)

**Purpose**: Measure API performance under load using k6 load testing

**Key Features**:

- Load testing with k6
- Response time measurement (p95 thresholds)
- Error rate monitoring
- RAG endpoint performance testing

**Quick Start**:

```bash
# Run k6 performance tests and generate report
pnpm eval:k6:report

# Run tests only
pnpm eval:k6
```

**Documentation**: See [`k6/README.md`](k6/README.md) for detailed usage, load patterns, and performance thresholds.

### 3. Conversational RAG Testing

**Purpose**: Evaluate conversational AI capabilities and cultural heritage accuracy

**Key Features**:

- Multi-turn conversation testing with cultural context
- Response quality assessment for museum content
- Cultural sensitivity validation
- Source attribution accuracy testing

**Quick Start**:

```bash
# Run conversational RAG tests
node evaluation/comprehensive-conversation-tests.mjs
```

## Quick Start

### Search Quality Evaluation

```typescript
import { runComprehensiveEvaluation, loadEvaluationData } from './evaluation';

const { queries, judgments } = await loadEvaluationData();
const results = await runComprehensiveEvaluation(queries, judgments);
console.log(results.summary);
```

### Performance Testing

```bash
# Run performance tests
k6 run evaluation/k6/k6-api-test.ts

# Run with RAG endpoints
ENABLE_RAG=1 k6 run evaluation/k6/k6-api-test.ts
```

## Performance Thresholds

### Search Quality

- NDCG@5 > 0.6 (Good)
- NDCG@5 > 0.8 (Excellent)

### Performance Testing

- Artwork browsing: p95 < 1000ms
- Person browsing: p95 < 1000ms
- Artwork detail: p95 < 500ms
- RAG endpoints: p95 < 2000ms
- Error rate: < 1%
- Check success rate: > 99%

## Dependencies

- `@types/k6` - k6 TypeScript definitions
- `lodash` - Utility functions for data processing
- `@elastic/elasticsearch` - Search engine integration
- `openai` - AI model integration for evaluation

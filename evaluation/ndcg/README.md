# NDCG@5 Search Quality Evaluation

This directory contains comprehensive search quality evaluation tools using NDCG@5 (Normalized Discounted Cumulative
Gain) scoring to measure search result relevance and accuracy.

## Quick Start

```bash
# Run NDCG evaluation and generate markdown report
pnpm eval:ndcg:report

# Run evaluation with JSON output only
pnpm eval:ndcg

# Generate report from existing results
node evaluation/ndcg/generate-report.mjs
```

## What's Evaluated

The evaluation tests **10 carefully curated queries** across different search scenarios:

- **Artist Queries** - "Find artworks by Claude Monet", "Who was Pablo Picasso?", "Show me paintings by Vincent van
  Gogh"
- **Style Queries** - "Find Expressionist artworks", "Show me Cubist paintings"
- **Subject Queries** - "Find portraits in the collection", "Show me landscape paintings"
- **Demographic Queries** - "What Swiss artists are in the collection?", "What artworks are by female artists?"
- **Temporal Queries** - "What artworks were created in the 19th century?"

## Search Methods Compared

The evaluation compares three search approaches:

- **Lexical-only** - Traditional keyword matching
- **Vector-only** - Semantic similarity using embeddings
- **Hybrid** - Combination of lexical and vector search

## Evaluation Process

1. **Query Execution** - Each query is run against all three search methods
2. **Relevance Scoring** - Manual judgments assign relevance scores (0-3) to each result
3. **NDCG@5 Calculation** - Normalized Discounted Cumulative Gain at position 5
4. **Performance Ranking** - Methods are ranked by overall NDCG@5 score

## Output Files

- `ndcg-performance-report.md` - Comprehensive markdown report with analysis
- `ndcg-evaluation-results.json` - Latest evaluation results (overwritten each run)
- `judgments.json` - Manual relevance judgments for all queries

## Prerequisites

- Development server running (`pnpm dev`)
- MongoDB running (`pnpm mongodb:start`)
- Elasticsearch running (for search functionality)

The evaluation will automatically check if services are running and provide clear error messages if not.

## Performance Benchmarks

| Category             | Target NDCG@5 | Current Performance | Status            |
| -------------------- | ------------- | ------------------- | ----------------- |
| **Artist Queries**   | 80%           | 96.6%               | ✅ Exceeds target |
| **Style Queries**    | 85%           | 99.5%               | ✅ Exceeds target |
| **Subject Queries**  | 75%           | 100.0%              | ✅ Exceeds target |
| **Temporal Queries** | 70%           | 91.1%               | ✅ Exceeds target |

## Relevance Scoring Scale

- **3 - Highly Relevant** - Directly answers the query
- **2 - Moderately Relevant** - Partially relevant or related
- **1 - Somewhat Relevant** - Tangentially related
- **0 - Not Relevant** - No relevance to the query

## Key Findings

### Strengths

- **Vector search dramatically outperforms lexical** (+325.3% improvement)
- **Hybrid and vector-only perform identically** (suggesting lexical component needs optimization)
- **All query categories exceed performance targets**

### Critical Issues Identified

- **Token Confusion** - "van" vs "van Gogh" entity linking failure
- **Missing Gender Metadata** - No explicit `artistGender` field for female artist queries
- **Weak Nationality Metadata** - Inconsistent country-based filtering
- **Duplication Noise** - Multiple entries for same artwork in results

## Recommendations

### Immediate Actions

1. **Fix Entity Linking** - Implement proper artist name normalization
2. **Add Gender Metadata** - Create explicit `artistGender` field
3. **Improve Nationality Metadata** - Add `artistNationality` field
4. **Implement Deduplication** - Remove duplicate entries in search results

### Medium-term Improvements

1. **Enhance Date Metadata** - Improve temporal filtering consistency
2. **Add Medium Filtering** - Distinguish between paintings, prints, and drawings
3. **Improve Biographical Queries** - Better weighting for "who was" questions
4. **Optimize Hybrid Search** - Fine-tune lexical/vector combination weights

## Technical Details

### NDCG@5 Calculation

```typescript
NDCG@5 = DCG@5 / IDCG@5

where:
DCG@5 = Σ(rel_i / log2(i + 1)) for i = 1 to 5
IDCG@5 = DCG@5 with results sorted by relevance (descending)
```

### Evaluation Data

- **Total Queries**: 10
- **Total Judgments**: 113
- **Evaluation Duration**: ~8 seconds
- **Search Methods**: 3 (lexical, vector, hybrid)

## Troubleshooting

### Common Issues

- **"No NDCG evaluation results found"** - Run `pnpm eval:ndcg` first
- **"Search service unavailable"** - Ensure Elasticsearch is running
- **"Database connection failed"** - Ensure MongoDB is running

### Debug Mode

```bash
# Run with verbose logging
DEBUG=1 pnpm eval:ndcg
```

# k6 Performance Testing

This directory contains k6 performance tests for the museum API endpoints.

## Quick Start

```bash
# Run performance tests and generate markdown report
pnpm eval:k6:report

# Run tests with JSON output only
pnpm eval:k6

# Run tests with summary data
pnpm eval:k6:summary
```

## What's Tested

- **Artwork Browsing** - Up to 50 concurrent users testing pagination and listing
- **Artwork Details** - Up to 40 concurrent users testing individual record retrieval
- **Person Browsing** - Up to 30 concurrent users testing artist/author search
- **Movements List** - 10 concurrent users testing art movement metadata
- **RAG Endpoints** - Up to 20 concurrent users testing AI-powered queries

## Load Testing Approach

The test uses **ramping load patterns** to simulate realistic museum traffic:

- **Peak load**: 50 concurrent users (artwork browsing)
- **Typical load**: 20-40 concurrent users
- **RAG testing**: 20 users max (due to AI processing overhead)
- **Total test duration**: ~45 seconds with staggered scenarios

## Output Files

- `k6-performance-report.md` - GitHub-friendly markdown report
- `k6-results.json` - Raw performance data
- `k6-summary.json` - Aggregated metrics

## Prerequisites

- Development server running (`pnpm dev`)
- MongoDB running (`pnpm mongodb:start`)

The test will automatically check if the server is running and provide clear error messages if not.

## Performance Thresholds

| Endpoint       | P95 Target | Notes                                   |
| -------------- | ---------- | --------------------------------------- |
| Artwork Browse | <1000ms    | Main listing page                       |
| Artwork Detail | <500ms     | Individual artwork view                 |
| Person Browse  | <1000ms    | Artist search results                   |
| Movements List | <2000ms    | Metadata endpoint                       |
| RAG Load       | <2000ms    | AI processing (higher latency expected) |

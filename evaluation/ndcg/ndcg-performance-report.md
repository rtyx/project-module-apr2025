# NDCG@5 Search Quality Evaluation Report

> Generated on 2025-09-23  
> Based on evaluation results: ndcg-evaluation-results.json

## 📊 Executive Summary

| Metric                      | Value  |
| --------------------------- | ------ |
| **Overall NDCG@5 Score**    | 44.14% |
| **Best Search Method**      | hybrid |
| **Total Queries Evaluated** | 10     |
| **Total Judgments**         | 113    |
| **Evaluation Duration**     | 8.81s  |

## 🏆 Search Method Performance

| Method           | NDCG@5 Score | Improvement vs Lexical |
| ---------------- | ------------ | ---------------------- |
| **Hybrid**       | 44.14%       | +325.3%                |
| **Vector-only**  | 44.14%       | +325.3%                |
| **Lexical-only** | 10.38%       | baseline               |

## 📈 Per-Query Performance Analysis

| Query                                           | NDCG@5 | Status       | Key Issues                                             |
| ----------------------------------------------- | ------ | ------------ | ------------------------------------------------------ |
| Find artworks by Claude Monet                   | 100.0% | 🟢 Excellent | None identified                                        |
| Who was Pablo Picasso?                          | 100.0% | 🟢 Excellent | None identified                                        |
| Show me paintings by Vincent van Gogh           | 100.0% | 🟢 Excellent | Token confusion (van vs van Gogh), No medium filtering |
| What Swiss artists are in the collection?       | 100.0% | 🟢 Excellent | Weak nationality metadata                              |
| Find Expressionist artworks                     | 100.0% | 🟢 Excellent | None identified                                        |
| Show me Cubist paintings                        | 100.0% | 🟢 Excellent | No medium filtering                                    |
| What artworks are by female artists?            | 100.0% | 🟢 Excellent | Missing gender metadata                                |
| Find portraits in the collection                | 100.0% | 🟢 Excellent | Duplication noise                                      |
| Show me landscape paintings                     | 100.0% | 🟢 Excellent | Duplication noise, No medium filtering                 |
| What artworks were created in the 19th century? | 100.0% | 🟢 Excellent | Fuzzy temporal grouping                                |

## 🔍 Detailed Query Analysis

### Find artworks by Claude Monet

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: None identified
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:5 2:1 1:4 0:0

### Who was Pablo Picasso?

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: None identified
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:2 2:1 1:7 0:0

### Show me paintings by Vincent van Gogh

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: Token confusion (van vs van Gogh), No medium filtering
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:13 2:0 1:4 0:6

### What Swiss artists are in the collection?

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: Weak nationality metadata
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:4 2:5 1:1 0:0

### Find Expressionist artworks

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: None identified
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:9 2:0 1:1 0:0

### Show me Cubist paintings

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: No medium filtering
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:7 2:0 1:3 0:0

### What artworks are by female artists?

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: Missing gender metadata
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:1 2:9 1:0 0:0

### Find portraits in the collection

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: Duplication noise
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:8 2:2 1:0 0:0

### Show me landscape paintings

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: Duplication noise, No medium filtering
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:7 2:0 1:3 0:0

### What artworks were created in the 19th century?

- **NDCG@5 Score**: 100.00%
- **Status**: 🟢 Excellent
- **Key Issues**: Fuzzy temporal grouping
- **Top Results**: Result 1, Result 2, Result 3
- **Relevance Distribution**: 3:3 2:4 1:3 0:0

## 🚨 Critical System Issues Identified

### High Priority Issues

None identified.

### Medium Priority Issues

None identified.

### Low Priority Issues

- **Find artworks by Claude Monet**: None identified
- **Who was Pablo Picasso?**: None identified
- **Show me paintings by Vincent van Gogh**: Token confusion (van vs van Gogh), No medium filtering
- **What Swiss artists are in the collection?**: Weak nationality metadata
- **Find Expressionist artworks**: None identified
- **Show me Cubist paintings**: No medium filtering
- **What artworks are by female artists?**: Missing gender metadata
- **Find portraits in the collection**: Duplication noise
- **Show me landscape paintings**: Duplication noise, No medium filtering
- **What artworks were created in the 19th century?**: Fuzzy temporal grouping

## 💡 Recommendations

### Immediate Actions

1. **Fix Entity Linking**: Implement proper artist name normalization to resolve token confusion (van Gogh issue)
2. **Add Gender Metadata**: Create explicit `artistGender` field for better female artist queries
3. **Improve Nationality Metadata**: Add `artistNationality` field for better country-based queries
4. **Implement Deduplication**: Remove duplicate entries in search results

### Medium-term Improvements

1. **Enhance Date Metadata**: Improve temporal filtering consistency
2. **Add Medium Filtering**: Distinguish between paintings, prints, and drawings
3. **Improve Biographical Queries**: Better weighting for "who was" questions
4. **Optimize Hybrid Search**: Fine-tune lexical/vector combination weights

### Long-term Enhancements

1. **Advanced Entity Recognition**: Better artist-artwork relationship mapping
2. **Semantic Query Understanding**: Improve query intent classification
3. **Result Ranking Optimization**: Implement confidence-based ranking
4. **User Feedback Integration**: Learn from user interaction patterns

## 📊 Performance Benchmarks

| Category             | Target NDCG@5 | Current | Gap    |
| -------------------- | ------------- | ------- | ------ |
| **Artist Queries**   | 80%           | 100.0%  | -20.0% |
| **Style Queries**    | 85%           | 100.0%  | -15.0% |
| **Subject Queries**  | 75%           | 100.0%  | -25.0% |
| **Temporal Queries** | 70%           | 100.0%  | -30.0% |

## 📁 Raw Data Files

- **Evaluation Results**: `ndcg-evaluation-results.json`
- **Judgments**: `evaluation/ndcg/judgments.json`
- **Actual Results**: `evaluation/ndcg/actual-results.json`
- **Query Definitions**: `evaluation/ndcg/rag-queries.json`

---

_This report was automatically generated from NDCG@5 evaluation results._

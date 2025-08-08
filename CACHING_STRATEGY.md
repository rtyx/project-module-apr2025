# Caching Strategy for Next.js Application

This document outlines the caching strategies implemented to minimize API calls and improve performance.

## Overview

The application uses a multi-layered caching approach:

1. **Client-Side Caching** with React Query (TanStack Query)
2. **Server-Side Caching** with in-memory cache
3. **HTTP Caching** with proper cache headers
4. **Browser Caching** for static assets

## 1. React Query (Client-Side Caching)

### Configuration
- **Stale Time**: 10 minutes (data considered fresh for 10 minutes)
- **Garbage Collection Time**: 20 minutes (data kept in cache for 20 minutes)
- **Retry**: 3 attempts for failed requests
- **Refetch on Window Focus**: Only if data is stale

### Cached Data Types

#### Static Data (60-minute cache)
- Categories
- Keywords  
- Movements
- Artists (with search)

#### Dynamic Data (4-minute cache)
- Artworks search results

### Usage

```typescript
// For static data
const { data: categories, isLoading } = useCategories();

// For dynamic data
const { data: artworks, isLoading } = useArtworksSearch({
  page: 1,
  pageSize: 12,
  search: 'mona lisa'
});
```

## 2. Server-Side Caching

### In-Memory Cache
- Simple Map-based cache with TTL
- Automatic cleanup of expired entries
- 60-minute cache for static data

### Cached Functions
- `getCategories()` - 60 minutes
- `getKeywords()` - 60 minutes
- `getMovements()` - 60 minutes

## 3. HTTP Caching Headers

### Static Data APIs
- **Cache-Control**: `public, max-age=3600, s-maxage=7200`
- **Browser Cache**: 60 minutes
- **CDN Cache**: 2 hours (doubled from 1 hour)

### Dynamic Data APIs
- **Cache-Control**: `public, max-age=240, s-maxage=600`
- **Browser Cache**: 4 minutes
- **CDN Cache**: 10 minutes
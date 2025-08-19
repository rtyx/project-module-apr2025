# IIIF Implementation TODO

## Overview

This directory will contain the IIIF (International Image Interoperability Framework) implementation for high-resolution, zoomable image tiles.

## TODO: Implement IIIF APIs

### 1. IIIF Image API (`[...params]/route.ts`)

- **Purpose**: Serve image tiles dynamically from S3 images
- **Endpoint**: `/api/iiif/{id}/{region}/{size}/{rotation}/{quality}.{format}`
- **Info endpoint**: `/api/iiif/{id}/info.json`
- **Features needed**:
  - Dynamic tile generation using Sharp
  - Support for JPEG, PNG, WebP formats
  - Region extraction and resizing
  - Integration with S3 image storage
  - Proper CORS headers

### 2. IIIF Presentation API (`manifest/[id]/route.ts`)

- **Purpose**: Generate IIIF manifests for artwork metadata
- **Endpoint**: `/api/iiif/manifest/{id}`
- **Features needed**:
  - Artwork metadata integration
  - Canvas and image resource definitions
  - Attribution and licensing information
  - IIIF 2.1 specification compliance

### 3. Viewer Integration

- **Update IIIFViewer component** to support both modes:
  - Direct image loading (current implementation)
  - IIIF tile loading (future enhancement)
- **Graceful fallback** from IIIF to direct images
- **Performance benefits** of tile-based loading for large images

### 4. Dependencies to Add

```json
{
  "sharp": "^0.34.3"
}
```

### 5. Configuration

- Environment variables for S3 access
- IIIF tile size configuration (512x512 recommended)
- Cache control headers for performance

## Current Status

- ✅ Direct image loading working
- ❌ IIIF tile serving not implemented
- ❌ IIIF manifests not implemented

## Notes

- IIIF provides significant benefits for large, high-resolution images
- Enables better zoom performance and bandwidth efficiency
- Required for integration with external IIIF viewers
- Should maintain backward compatibility with direct image loading

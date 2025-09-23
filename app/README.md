# App Directory

This directory contains the Next.js 15.5+ App Router application structure for Gazing Head, Kunsthaus Zürich's public
online collection platform.

## Structure

- **`[lang]/`** - Internationalization routes with dynamic language segments
- **`api/`** - API routes for backend functionality including language detection and image handling
- **`components/`** - Reusable React components
- **`hooks/`** - Custom React hooks
- **`i18n/`** - Internationalization configuration and utilities
- **`lib/`** - Utility libraries and helper functions
- **`types/`** - TypeScript type definitions specific to the app
- **`ui/`** - UI components organized by feature (sidebar, homepage, shared components, etc.)

## Key Files

- **`layout.tsx`** - Root layout component with Mantine UI setup and metadata
- **`page.tsx`** - Root page that redirects to default locale
- **`providers.tsx`** - Context providers and global state setup
- **`globals.css`** - Global CSS styles
- **`theme.ts`** - Theme configuration
- **`const.ts`** - Application constants

## Technology Stack

- Next.js 15.5+ with App Router
- React 19+
- Mantine UI component library
- TypeScript 5.7
- Internationalization (i18n) support
- TanStack React Query for data fetching

This is Gazing Head, a multilingual art collection browsing application for Kunsthaus Zürich, featuring modern React
patterns and internationalization support.

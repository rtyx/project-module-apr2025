/**
 * @fileoverview Next.js configuration for the museum application
 *
 * Configures Next.js for standalone deployment with Docker support,
 * webpack customizations for server-side logging, and dependency externals.
 *
 * @module next.config
 */

import type { NextConfig } from 'next';

/**
 * Next.js configuration with Docker and logging optimizations.
 *
 * Features:
 * - Standalone output for Docker deployment
 * - External packages for Pino logging compatibility
 * - Webpack fallbacks for server-only modules
 * - External dependencies for bundle optimization
 *
 * The standalone output creates a self-contained build that includes
 * only the necessary files, ideal for containerized deployments.
 */
const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: ['thread-stream', 'pino', 'pino-worker', 'pino-file', 'pino-pretty'],
  webpack: config => {
    config.resolve.fallback = {
      fs: false,
      net: false,
      tls: false,
    };
    config.externals.push('pino-pretty', 'encoding');

    // Suppress webpack cache warnings about large strings
    config.infrastructureLogging = {
      level: 'error',
    };

    // Configure webpack to suppress specific warnings
    config.stats = {
      ...config.stats,
      warningsFilter: [
        /Serializing big strings.*impacts deserialization performance/,
        ...(Array.isArray(config.stats?.warningsFilter) ? config.stats.warningsFilter : []),
      ],
    };

    return config;
  },
};

export default nextConfig;

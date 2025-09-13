import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  serverExternalPackages: [
    'thread-stream',
    'pino',
    'pino-worker',
    'pino-file',
    'pino-pretty',
  ],
  webpack: config => {
    config.resolve.fallback = {
      fs: false,
      net: false,
      tls: false,
    };
    config.externals.push('pino-pretty', 'encoding');
    return config;
  },
};

export default nextConfig;

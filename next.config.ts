import type { NextConfig } from 'next'

import { redirects } from './redirects'

const nextConfig: NextConfig = {
  // The Dockerfile asks for a self-contained server with only what it needs.
  output: process.env.BUILD_STANDALONE ? 'standalone' : undefined,
  images: {
    localPatterns: [{ pathname: '/assets/**' }],
    qualities: [75],
    // Resized copies are kept for a month instead of being made again.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  headers: async () => [
    {
      source: '/assets/:path*',
      headers: [
        {
          key: 'Cache-Control',
          // To replace a picture sooner than a day, give it a new file name.
          value: 'public, max-age=86400, stale-while-revalidate=604800',
        },
      ],
    },
  ],
  reactStrictMode: true,
  redirects,
}

export default nextConfig

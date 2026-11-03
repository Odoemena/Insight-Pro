import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Listing photos are already made in web sizes (public/stays), so they are served as they are
  images: { unoptimized: true },
  async headers() {
    return [{ source: '/stays/:path*.webp', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] }]
  },
}

export default nextConfig

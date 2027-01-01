import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Listing photos are already made in web sizes (public/stays), so they are served as they are
  images: { unoptimized: true },
  // Admin photo uploads: one photo per request, already shrunk in the browser (Vercel allows up to 4.5 MB)
  experimental: { serverActions: { bodySizeLimit: '4mb' }, agentUpgrade: 'security' },
  async headers() {
    return ['/stays/:path*.webp', '/hero/:path*.webp'].map((source) => ({ source, headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] }))
  },
}

export default nextConfig

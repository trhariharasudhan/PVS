/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  // Retail stock pages were retired: PVS weaves to order. Old links land on the right place.
  async redirects() {
    return [
      { source: '/shop', destination: '/custom-order', permanent: true },
      { source: '/shop/:path*', destination: '/custom-order', permanent: true },
      { source: '/cart', destination: '/custom-order', permanent: true },
      { source: '/checkout', destination: '/custom-order', permanent: true },
      { source: '/collections', destination: '/what-we-weave', permanent: true },
      { source: '/collections/:path*', destination: '/what-we-weave', permanent: true },
      { source: '/gallery', destination: '/our-craft', permanent: true },
      { source: '/manufacturing', destination: '/our-craft', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // staff areas never in search results
        source: '/:area(admin|portal)/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/:area(admin|portal)',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        // pre-rendered hero frames: cache for a year (rename the folder when frames change)
        source: '/hero/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;

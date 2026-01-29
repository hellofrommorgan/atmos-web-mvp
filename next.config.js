/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    appDir: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  env: {
    DEMO_MODE: process.env.DEMO_MODE || 'true',
    MUBERT_BASE_URL: process.env.MUBERT_BASE_URL || 'https://music-api.mubert.com/api/v3',
    MUBERT_CUSTOMER_ID: process.env.MUBERT_CUSTOMER_ID || '',
    MUBERT_ACCESS_TOKEN: process.env.MUBERT_ACCESS_TOKEN || '',
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'unsafe-none',
          },
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
    ];
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.mp3$/,
      type: 'asset/resource',
    });
    return config;
  },
};

module.exports = nextConfig;
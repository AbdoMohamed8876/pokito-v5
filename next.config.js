/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ['@anthropic-ai/sdk', 'groq-sdk', '@google/generative-ai'],
  },
  images: {
    remotePatterns: [],
  },
}

module.exports = nextConfig

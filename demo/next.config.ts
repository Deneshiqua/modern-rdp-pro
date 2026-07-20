import type { NextConfig } from 'next';
import path from 'path';

const repoName = process.env.NEXT_PUBLIC_REPO_NAME || '';
const basePath = repoName ? `/${repoName}` : '';
const isProdBuild = process.env.NODE_ENV === 'production';

const nextConfig: NextConfig = {
  // Static export yalnizca production build icin; dev modunda .next cache bozulmasin
  ...(isProdBuild ? { output: 'export' as const } : {}),
  basePath,
  assetPrefix: basePath,
  outputFileTracingRoot: path.resolve(__dirname, '..'),
  images: { unoptimized: true },
  transpilePackages: ['modern-rdp-pro'],
  webpack: (config) => {
    // Geliştirme sırasında kütüphane kaynak kodunu doğrudan kullan
    config.resolve.alias = {
      ...config.resolve.alias,
      'modern-rdp-pro/theme.css': path.resolve(__dirname, '../src/styles/theme.css'),
      'modern-rdp-pro': path.resolve(__dirname, '../src'),
    };
    return config;
  },
};

export default nextConfig;

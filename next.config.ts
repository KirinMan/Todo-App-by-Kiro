import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // パフォーマンス最適化設定
  
  // 静的サイト生成設定
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : 'export',
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  
  // 静的エクスポート時の設定
  ...(process.env.BUILD_STANDALONE !== 'true' && {
    images: {
      unoptimized: true,
    },
  }),
  
  // 実験的機能の有効化
  experimental: {
    // React 18の新機能を有効化
    appDir: true,
    // 静的最適化の改善
    optimizePackageImports: ['framer-motion', '@dnd-kit/core', '@dnd-kit/sortable'],
    // バンドルサイズの最適化
    bundlePagesRouterDependencies: true,
  },

  // 画像最適化設定
  images: {
    // 画像フォーマットの最適化
    formats: ['image/webp', 'image/avif'],
    // 画像サイズの最適化
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // 遅延読み込みの設定
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // コンパイラ最適化
  compiler: {
    // 本番環境でのconsole.log削除
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  // バンドル分析（開発時のみ）
  ...(process.env.ANALYZE === 'true' && {
    webpack: (config: any) => {
      config.plugins.push(
        new (require('@next/bundle-analyzer'))({
          enabled: true,
        })
      );
      return config;
    },
  }),

  // Webpack最適化設定
  webpack: (config: any, { dev, isServer }: any) => {
    // 本番環境での最適化
    if (!dev && !isServer) {
      // Tree shakingの最適化
      config.optimization.usedExports = true;
      config.optimization.sideEffects = false;
      
      // バンドルサイズの最適化
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          default: false,
          vendors: false,
          // React関連のライブラリを分離
          react: {
            name: 'react',
            chunks: 'all',
            test: /[\\/]node_modules[\\/](react|react-dom)[\\/]/,
            priority: 20,
          },
          // UI関連のライブラリを分離
          ui: {
            name: 'ui',
            chunks: 'all',
            test: /[\\/]node_modules[\\/](framer-motion|@dnd-kit)[\\/]/,
            priority: 15,
          },
          // その他のライブラリを分離
          vendor: {
            name: 'vendor',
            chunks: 'all',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
          },
        },
      };
    }

    // 開発環境での高速化
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      };
    }

    return config;
  },

  // ヘッダー最適化
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          // セキュリティヘッダー
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
          // パフォーマンス最適化ヘッダー
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
        ],
      },
      // 静的アセットのキャッシュ設定
      {
        source: '/static/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  // 圧縮設定
  compress: true,

  // 電力効率の最適化
  poweredByHeader: false,

  // 静的最適化は上部で設定済み
  
  // 開発環境での高速リフレッシュ
  reactStrictMode: true,
};

export default nextConfig;

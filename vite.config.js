import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath, URL } from 'url'
import { execSync } from 'child_process'

// Build id shown in the app and reported by each device: YYYYMMDD.HHMM-<commit> (UTC).
// Netlify sets COMMIT_REF, Vercel VERCEL_GIT_COMMIT_SHA; locally git is asked.
function buildVersion() {
  let sha = process.env.COMMIT_REF || process.env.VERCEL_GIT_COMMIT_SHA || '';
  if (!sha) {
    try { sha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { sha = 'local'; }
  }
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '.').slice(0, 13);
  return `${stamp}-${sha.slice(0, 7)}`;
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backendUrl = env.VITE_CHARITY_APP_BASE_URL || 'http://localhost:8000';
  let backendApiPattern = null;
  try {
    if (backendUrl) {
      const backendOrigin = new URL(backendUrl).origin;
      const escapedBackendOrigin = backendOrigin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      backendApiPattern = new RegExp(`^${escapedBackendOrigin}/api/.*`);
    }
  } catch {
    backendApiPattern = null;
  }
  
  const isProd = mode === 'production';
  const appVersion = buildVersion();

  return {
    logLevel: isProd ? 'error' : 'warn',
    define: {
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion),
    },
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    server: {
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
        '/uploads': {
          target: backendUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      // Keep production bundle compatible with older iOS Safari builds.
      target: ['es2017', 'safari12'],
      // Production build optimizations — esbuild is faster and lighter than terser
      minify: 'esbuild',
      esbuildOptions: {
        drop: ['console', 'debugger'],
      },
      // Code splitting for better caching
      rollupOptions: {
        maxParallelFileOps: 2,
        output: {
          manualChunks: {
            // Separate vendor chunks
            'react-vendor': ['react', 'react-dom', 'react-router-dom'],
            'radix-ui': ['@radix-ui/react-accordion', '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
            'form-handling': ['@hookform/resolvers', 'react-hook-form'],
            'query': ['@tanstack/react-query'],
            // Big libraries in their own files keep the main file well under the
            // service worker's precache limit (the build fails above it).
            'charts': ['recharts'],
            'pdf': ['jspdf', 'jspdf-autotable'],
            'canvas': ['html2canvas'],
            'motion': ['framer-motion'],
            'icons': ['lucide-react'],
            'dates': ['date-fns'],
          },
        },
      },
      // Reduce chunk size warnings
      chunkSizeWarningLimit: 1000,
      // Source maps for debugging (set to false if not needed)
      sourcemap: false,
    },
    plugins: [
      {
        // /version.json = the build on the server now. Phones compare it with their own build
        // (Profile "Check for updates", the admins' App versions page). Never cached.
        name: 'app-version-json',
        apply: 'build',
        generateBundle() {
          this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: appVersion }) });
        },
      },
      legacy({
        targets: ['defaults', 'ios >= 12', 'safari >= 12'],
        // Reduce polyfill size — only add what's actually used
        modernPolyfills: false,
        renderLegacyChunks: false,
      }),
      react(),
      VitePWA({
        // Manual registration lets main.jsx skip iOS; avoids stale-cache blank screens.
        registerType: 'prompt',
        injectRegister: 'null',
        // Use public/manifest.json as-is — do not let VitePWA generate its own
        // (generated manifest defaults to package.json "name" which is "charity-connect").
        manifest: false,
        manifestFilename: 'manifest.json',
        workbox: {
          importScripts: ['/push-sw.js'],
          cleanupOutdatedCaches: true,
          // Don't force-take control on update — prevents cache mismatch blanks.
          skipWaiting: false,
          clientsClaim: false,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,json}'],
          globIgnores: ['version.json'],
          // Safety margin; files above this are not cached for offline use and fail the build.
          maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
          runtimeCaching: [
            {
              // Relative API calls: network-first, fallback to cache when offline.
              urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-runtime-cache',
                networkTimeoutSeconds: 10,
                expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
            ...(backendApiPattern
              ? [{
                  // Remote backend API responses in production.
                  urlPattern: backendApiPattern,
                  handler: 'NetworkFirst',
                  options: {
                    cacheName: 'api-origin-runtime-cache',
                    networkTimeoutSeconds: 10,
                    expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
                    cacheableResponse: { statuses: [0, 200] },
                  },
                }]
              : []),
            {
              urlPattern: ({ request }) => request.destination === 'image',
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'image-runtime-cache',
                expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 },
                cacheableResponse: { statuses: [0, 200] },
              },
            },
          ],
        },
      }),
    ]
  };
});
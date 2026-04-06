import react from '@vitejs/plugin-react';
import fs from 'fs';
import { defineConfig, type CommonServerOptions } from 'vite';

// Base path for this app in the PSP shell.
// The starter CLI replaces 'template-monorepo' with your project name.
const APP_BASE_PATH = '/template-monorepo';

// Backend API server port (matches API_PORT in .env)
const API_PORT = 3003;

const proxy: CommonServerOptions['proxy'] = {
  '/api': {
    target: `http://localhost:${API_PORT}`,
    changeOrigin: false,
    ws: true,
    configure: (proxy) => {
      proxy.on('error', (err) => {
        // eslint-disable-next-line no-console
        console.log('[proxy] error:', err.message);
      });
      proxy.on('proxyReq', (_proxyReq, req) => {
        // eslint-disable-next-line no-console
        console.log('[proxy] ->', req.method, req.url);
      });
      proxy.on('proxyRes', (proxyRes, req) => {
        // eslint-disable-next-line no-console
        console.log('[proxy] <-', proxyRes.statusCode, req.url);
      });
    },
  },
};

const certDir = '../../certs';
const certKeyPath = `${certDir}/app.ogov.me-key.pem`;
const certPath = `${certDir}/app.ogov.me.pem`;
const hasCerts = fs.existsSync(certKeyPath) && fs.existsSync(certPath);

if (!hasCerts) {
  // eslint-disable-next-line no-console
  console.warn(
    '\n⚠ No HTTPS certificates found. Run: ./scripts/generate-certs.sh\n' +
      '  Dev server will start on HTTP instead.\n',
  );
}

const httpsConfig = hasCerts
  ? {
      key: fs.readFileSync(certKeyPath),
      cert: fs.readFileSync(certPath),
    }
  : undefined;

export default defineConfig({
  plugins: [react()],
  resolve: {
    conditions: ['@opengov/bed-source', 'import', 'module', 'browser', 'default'],
  },
  server: {
    open: hasCerts
      ? `https://app.ogov.me${APP_BASE_PATH}`
      : `http://localhost:5173${APP_BASE_PATH}`,
    host: '0.0.0.0',
    ...(httpsConfig
      ? {
          https: httpsConfig,
          port: 443,
          hmr: {
            host: 'app.ogov.me',
            protocol: 'wss',
            port: 443,
          },
        }
      : {}),
    proxy,
  },
  preview: {
    open: hasCerts ? `https://app.ogov.me${APP_BASE_PATH}` : undefined,
    host: '0.0.0.0',
    ...(httpsConfig
      ? {
          https: httpsConfig,
          port: 443,
        }
      : {}),
    proxy,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});

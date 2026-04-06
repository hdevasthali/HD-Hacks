import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// PSP Module Build Configuration
export default defineConfig({
  plugins: [react()],
  resolve: {
    conditions: ['@opengov/bed-source', 'import', 'module', 'browser', 'default'],
  },
  build: {
    lib: {
      entry: './src/psp-module.tsx',
      formats: ['es'],
      fileName: () => 'index.js',
    },
    outDir: 'dist/module',
    sourcemap: true,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-dom/client',
        'react-router',
        '@emotion/react',
        '@emotion/styled',
        '@mui/material',
        '@tanstack/react-query',
        '@auth0/auth0-react',
      ],
    },
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' keeps every asset reference relative so the built page also works
// when it is opened straight from disk.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    // The page must not contain any network-capable browser API at all:
    // dropping the modulepreload polyfill removes its fetch() helper.
    modulePreload: { polyfill: false },
    target: 'es2019',
    cssCodeSplit: false,
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
        entryFileNames: 'assets/app.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});

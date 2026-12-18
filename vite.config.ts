import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { copyRuntime } from './scripts/copy-runtime.mjs';

export default defineConfig({
  base: './',
  plugins: [react(), {
    name: 'game-runtime-assets',
    apply: 'build',
    async closeBundle() {
      await copyRuntime('dist');
    },
  }],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@game': path.resolve(__dirname, './src/game'),
      '@content': path.resolve(__dirname, './src/content'),
      '@features': path.resolve(__dirname, './src/features'),
      '@rendering': path.resolve(__dirname, './src/rendering'),
      '@infrastructure': path.resolve(__dirname, './src/infrastructure'),
      '@shared': path.resolve(__dirname, './src/shared'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@app': path.resolve(__dirname, './src/app'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
      },
    },
  },
  server: {
    port: 5173,
    open: false,
  },
});

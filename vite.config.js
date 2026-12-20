import { defineConfig } from 'vite';

// assets/ (svg files + manifest.json) is served as the static public dir.
export default defineConfig({
  base: './',
  publicDir: 'assets',
});

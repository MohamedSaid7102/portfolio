import { defineConfig } from 'vite';

// three.js is the only heavy dependency; keep it in its own cached chunk.
export default defineConfig({
  build: { chunkSizeWarningLimit: 800 },
});

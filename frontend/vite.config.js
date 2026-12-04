import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const page = (path) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // One HTML page per design: "/" (main design), "/pop/", "/prism/", "/cosmos/", "/classic/" (the original).
    rollupOptions: {
      input: {
        main: page('./index.html'),
        pop: page('./pop/index.html'),
        prism: page('./prism/index.html'),
        cosmos: page('./cosmos/index.html'),
        classic: page('./classic/index.html'),
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5001',
    },
  },
});

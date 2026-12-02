import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function resolveBackendPort() {
  if (process.env.BACKEND_PORT) return process.env.BACKEND_PORT;
  try {
    const dir = path.dirname(fileURLToPath(import.meta.url));
    const envPath = path.resolve(dir, '../server/.env');
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^\s*PORT\s*=\s*(\d+)/m);
    if (match) return match[1];
  } catch {
    // Fall back to default port
  }
  return '5000';
}

const backendTarget = `http://127.0.0.1:${resolveBackendPort()}`;

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/socket.io': {
        target: backendTarget,
        ws: true,
      },
    },
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/socket.io': {
        target: backendTarget,
        ws: true,
      },
    },
  },
});

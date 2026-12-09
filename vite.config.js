import { cpSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-showcase-images',
      closeBundle() {
        cpSync(resolve(process.cwd(), 'Images'), resolve(process.cwd(), 'dist', 'Images'), { recursive: true });
      }
    }
  ]
});

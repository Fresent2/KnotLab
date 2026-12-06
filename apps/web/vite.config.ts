import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { leanBridge } from './server/lean-bridge.ts';

export default defineConfig({
  base: './',
  plugins: [react(), leanBridge()],
  server: { fs: { allow: ['../..'] } },
});

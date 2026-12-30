import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  envDir: '..',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        softwareDevelopment: resolve(import.meta.dirname, 'services/software-development/index.html'),
        mobileAppDevelopment: resolve(import.meta.dirname, 'services/mobile-app-development/index.html'),
        cloudSolutions: resolve(import.meta.dirname, 'services/cloud-solutions/index.html'),
        aiIntegrations: resolve(import.meta.dirname, 'services/ai-integrations/index.html'),
        webDesignDevelopment: resolve(import.meta.dirname, 'services/web-design-development/index.html')
      }
    }
  },
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:4000' }
  }
});

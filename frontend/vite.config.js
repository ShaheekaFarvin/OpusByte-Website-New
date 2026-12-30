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
        about: resolve(import.meta.dirname, 'about/index.html'),
        services: resolve(import.meta.dirname, 'services/index.html'),
        ourWorks: resolve(import.meta.dirname, 'our-works/index.html'),
        contact: resolve(import.meta.dirname, 'contact/index.html'),
        team: resolve(import.meta.dirname, 'meet-the-team/index.html'),
        clients: resolve(import.meta.dirname, 'our-clients/index.html'),
        methodology: resolve(import.meta.dirname, 'methodology/index.html'),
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

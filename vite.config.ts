import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  // This ensures your assets load correctly on GitHub Pages
  base: '/Mess-Wise/', 
  
  plugins: [
    react(), 
    tailwindcss()
  ],
  
  resolve: {
    alias: {
      // This allows you to use '@/' as a shortcut for your src folder
      '@': path.resolve(__dirname, './src'),
    },
  },
  
  server: {
    port: 3000,
    hmr: false,
    proxy: {
      '/trpc': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});

import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, decodeURIComponent(ROOT), '');
  // Variavel propria: PORT pode vir do terminal com a porta do proprio Vite.
  const api = env.DEV_API_URL || 'http://127.0.0.1:3333';
  const proxy = Object.fromEntries(['/api', '/uploads', '/media', '/sitemap.xml'].map((path) => [path, api]));
  return {
    plugins: [react()],
    envDir: decodeURIComponent(ROOT), // somente variaveis VITE_* chegam ao navegador
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, proxy },
    build: {
      rollupOptions: { output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'], forms: ['react-hook-form'] } } }
    }
  };
});

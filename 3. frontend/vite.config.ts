import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { validateProductionApiBaseUrl } from './config/api-base-url-validation.js';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');

  validateProductionApiBaseUrl(env.VITE_API_BASE_URL, mode);

  return {
    base: env.VITE_BASE_PATH || '/',
    plugins: [react()],
  };
});

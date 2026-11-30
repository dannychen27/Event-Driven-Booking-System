import react from '@vitejs/plugin-react'
import { defineConfig } from "vite";

// https://vite.dev/config/
const base =
  process.env.GITHUB_PAGES === "true"
    ? "/Event-Driven-Booking-System/"
    : "/";

export default defineConfig({
  base,
  plugins: [react()],
});


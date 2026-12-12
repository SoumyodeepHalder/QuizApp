import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Forward API calls to Django, so no CORS setup is needed.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/api": "http://127.0.0.1:8000" } },
});

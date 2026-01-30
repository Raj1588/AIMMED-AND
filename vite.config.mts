// vite.config.mts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const isDev = mode === "development";

  return {
    // IMPORTANT for packaged Electron (loads via file://)
    base: "./",

    // Match your electron:dev script which waits on http://localhost:5173
    server: {
      host: true,        // listen on all interfaces (IPv4/IPv6)
      port: 5173,
    },
    preview: {
      port: 5173,
    },

    plugins: [
      react(),
      isDev && componentTagger(),
    ].filter(Boolean),

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },

    build: {
      outDir: "dist",    // where index.html ends up for Electron prod
      sourcemap: true,   // helpful for debugging white screen issues
      emptyOutDir: true,
    },
  };
});

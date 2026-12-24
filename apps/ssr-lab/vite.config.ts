import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  build: isSsrBuild
    ? {
        outDir: "dist/server",
        rollupOptions: {
          input: "src/entry-server.tsx",
        },
      }
    : {
        outDir: "dist/client",
        rollupOptions: {
          input: "src/entry-client.tsx",
          output: { entryFileNames: "client.js" },
        },
      },
}));

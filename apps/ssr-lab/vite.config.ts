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
        cssCodeSplit: false,
        rollupOptions: {
          input: {
            client: "src/entry-client.tsx",
            items: "src/entry-items.tsx",
            "items-stream": "src/entry-items-stream.tsx",
          },
          output: {
            entryFileNames: "[name].js",
            assetFileNames: "[name][extname]",
          },
        },
      },
}));

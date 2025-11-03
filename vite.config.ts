import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import checker from "vite-plugin-checker";
import { createMockStreamingPlugin } from "./src/utils/mockStreamingPlugin";
import type { MockConfig } from "./src/utils/mockStreamingPlugin";

const MOCK_CONFIG: MockConfig = {
  enableMock: false,
  mockMode: "responses",
  enableAttachmentMock: false,
};

const mockPlugin = createMockStreamingPlugin(MOCK_CONFIG);

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    checker({
      typescript: true,
    }),
    mockPlugin,
  ],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "https://rag.aiml.hpc.shell:8082",
        changeOrigin: true,
        secure: false,
        ws: true,
        bypass: mockPlugin.getProxyBypass(),
      },
      "/v1": {
        target: "https://rag.aiml.hpc.shell:8082",
        changeOrigin: true,
        secure: false,
        ws: true,
        bypass: mockPlugin.getProxyBypass(),
      },
      "/auth": {
        target: "https://rag.aiml.hpc.shell:8082",
        changeOrigin: true,
        secure: false,
        ws: true,
      },
    },
  },
  build: {
    sourcemap: true,
  },
  esbuild: {
    logOverride: { "this-is-undefined-in-esm": "silent" },
  },
  optimizeDeps: {
    include: ["react", "react-dom"],
  },
  define: {
    __DEV__: true,
  },
});

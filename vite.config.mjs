import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

function vendorChunkName(id) {
  if (
    id.includes("node_modules/aws-amplify") ||
    id.includes("node_modules/@aws-sdk") ||
    id.includes("node_modules/@smithy")
  ) {
    return "aws";
  }
  if (id.includes("node_modules/@mui") || id.includes("node_modules/@emotion")) {
    return "ui";
  }
  if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) {
    return "react";
  }
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
  },
  build: {
    outDir: "build",
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: vendorChunkName, debugName: "vendor" }],
        },
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
  },
});

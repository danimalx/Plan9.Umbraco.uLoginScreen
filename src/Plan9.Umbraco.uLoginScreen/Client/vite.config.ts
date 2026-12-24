import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: {
      entry: "src/login-screen-dashboard.element.ts",
      formats: ["es"],
      fileName: "u-login-screen",
    },
    outDir: "../wwwroot/App_Plugins/uLoginScreen",
    emptyOutDir: true,
    rollupOptions: {
      external: [/^@umbraco/],
    },
  },
});

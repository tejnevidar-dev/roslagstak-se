import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { execFileSync } from "child_process";

/** After build, write per-route HTML with canonical/robots already in the head. */
const staticHeads = () => ({
  name: "static-heads",
  apply: "build" as const,
  closeBundle() {
    execFileSync("node", ["scripts/generate-static-heads.mjs"], { stdio: "inherit" });
  },
});

// https://vitejs.dev/config/
export default defineConfig(() => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), staticHeads()],
  build: {
    // Dela ut tunga bibliotek i egna chunkar så att sidkoden kan cachas separat.
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom", "react-helmet-async"],
          charts: ["recharts"],
        },
      },
    },
    chunkSizeWarningLimit: 700,
    // Logotypfilerna i visningsstorlek är under 4 KiB och skulle annars bakas in som base64 i JS-paketet (alla
    // varianter, även de som aldrig väljs). De ska vara egna filer som webbläsaren väljer bland. Övriga filer: Vites standard.
    assetsInlineLimit: (fil: string) => (/roslagstak-logo-(white-)?\d+\.(png|webp)$/.test(fil) ? false : undefined),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
}));

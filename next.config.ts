import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";

// cacheComponents sengaja tidak diaktifkan: route Serwist memakai segment config
// (`dynamic`, `revalidate`) dan halaman aplikasi ini sepenuhnya statis.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withSerwist(nextConfig);

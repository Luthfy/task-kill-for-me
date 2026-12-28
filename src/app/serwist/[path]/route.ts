import { createSerwistRoute } from "@serwist/turbopack";

// Halaman utama di-precache agar aplikasi bisa dibuka offline setelah kunjungan
// pertama. Revisi baru di tiap build supaya HTML lama tidak tertinggal di cache.
const revision = crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    additionalPrecacheEntries: [{ url: "/", revision }],
    swSrc: "src/app/sw.ts",
    useNativeEsbuild: true,
  });

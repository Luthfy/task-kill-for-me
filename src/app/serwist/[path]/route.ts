import { createSerwistRoute } from "@serwist/turbopack";

// Halaman utama di-precache agar aplikasi bisa dibuka offline setelah kunjungan
// pertama. Revisi baru di tiap build supaya HTML lama tidak tertinggal di cache.
const revision = crypto.randomUUID();

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    additionalPrecacheEntries: [{ url: "/", revision }],
    swSrc: "src/app/sw.ts",
    // Pola bawaan Serwist, ditambah woff2 agar font tetap tampil saat offline.
    globPatterns: [
      ".next/static/**/*.{js,css,html,ico,apng,png,avif,jpg,jpeg,jfif,pjpeg,pjp,gif,svg,webp,json,webmanifest,woff2}",
      "public/**/*",
    ],
    useNativeEsbuild: true,
  });

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  const icons = [
    { src: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
    { src: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
  ];

  return {
    id: "/",
    name: "Task Kill For Me",
    short_name: "Task Kill",
    description: "Tasklist pribadi yang berjalan offline dan tanpa login.",
    lang: "id",
    start_url: "/",
    display: "standalone",
    background_color: "#0b3b36",
    theme_color: "#0b3b36",
    icons: [
      ...icons,
      ...icons.map((icon) => ({ ...icon, purpose: "maskable" as const })),
    ],
  };
}

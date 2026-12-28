import { SerwistProvider } from "@serwist/turbopack/react";
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  applicationName: "Task Kill For Me",
  title: "Task Kill For Me",
  description: "Tasklist pribadi yang berjalan offline dan tanpa login.",
  appleWebApp: { capable: true, title: "Task Kill For Me" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b3b36" },
    { media: "(prefers-color-scheme: dark)", color: "#0a2f2b" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        {/* reloadOnOnline dimatikan: reload otomatis akan mengunci aplikasi dan
            membuang teks yang sedang diketik setiap kali koneksi kembali. */}
        <SerwistProvider
          swUrl="/serwist/sw.js"
          disable={process.env.NODE_ENV === "development"}
          reloadOnOnline={false}
        >
          {children}
        </SerwistProvider>
      </body>
    </html>
  );
}

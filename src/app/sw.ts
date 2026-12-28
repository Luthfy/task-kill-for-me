import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { disableNavigationPreload, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    // Diisi Serwist saat build dengan daftar aset yang di-precache.
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

// Dengan navigation preload, Firefox gagal membuka halaman saat offline: preload
// yang gagal menghasilkan respons error yang dipakai Serwist, bukan salinan di
// cache. Harus dimatikan secara eksplisit karena statusnya tersimpan di browser
// yang pernah memakai versi sebelumnya.
disableNavigationPreload();

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  runtimeCaching: defaultCache,
});

serwist.addEventListeners();

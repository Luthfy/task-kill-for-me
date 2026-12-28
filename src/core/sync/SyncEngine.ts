/** Placeholder v2.0. Belum ada implementasi: v1.0 tidak mengirim data ke mana pun. */
export interface SyncEngine {
  start(): void;
  stop(): void;
  /** Kirim record `pending`, lalu tarik perubahan dari server. */
  syncNow(): Promise<void>;
}

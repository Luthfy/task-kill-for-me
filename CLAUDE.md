# Project: Task Kill For Me (Local-First Tasklist PWA)

Aplikasi tasklist pribadi tanpa login yang berjalan sepenuhnya di sisi klien (*local-first*), dapat di-install sebagai Chrome App (PWA), dan di-host di Vercel. Dilengkapi fitur penguncian otomatis (*auto-lock*) menggunakan static password awal saat aplikasi tidak diakses. Arsitektur dirancang modular agar siap ditambahkan fitur *auto-sync* ke cloud/backend di masa depan.

## Tech Stack
- **Framework:** Next.js (App Router), React, TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **State Management:** Zustand (untuk UI state & status lock)
- **Local Database:** IndexedDB via `Dexie.js` (bukan `localStorage` untuk data task, agar skalabel, asynchronous, dan siap untuk mekanisme sync)
- **PWA:** Web App Manifest (`src/app/manifest.ts`) + Service Worker (`Serwist` / `@serwist/next` agar kompatibel dengan Next.js App Router di Vercel)
- **Hosting:** Vercel

## Perintah Penting
- `npm run dev` — Menjalankan server development
- `npm run build` — Build produksi (wajib lulus tanpa error TypeScript/ESLint sebelum deploy Vercel)
- `npm run lint` — Cek ESLint
- `npm run typecheck` — `tsc --noEmit` untuk validasi tipe

## Arsitektur & Struktur Folder
Gunakan pemisahan *layer* agar logic penyimpanan lokal terisolasi dari UI (memudahkan integrasi *auto-sync* nantinya):

```text
src/
├── app/                  # Routing Next.js App Router & manifest.ts
├── components/
│   ├── ui/               # Komponen dasar (Button, Input, Modal)
│   ├── lock/             # LockScreen, IdleTimerProvider
│   └── tasks/            # TaskList, TaskItem, TaskForm
├── core/
│   ├── db/               # Konfigurasi schema Dexie.js (IndexedDB)
│   ├── repositories/     # Interface & implementasi CRUD (LocalTaskRepository)
│   └── sync/             # Placeholder/interface untuk SyncEngine masa depan
├── hooks/                # Custom hooks (useIdleLock, useTasks, usePWAInstall)
├── store/                # Zustand stores (useAuthLockStore, useUIStore)
└── types/                # Definisi tipe TypeScript (Task, SyncMetadata)

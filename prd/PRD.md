# Product Requirements Document (PRD)

- **Nama Proyek:** Local-First Tasklist PWA (Working Title)
- **Status:** Draft v1.0
- **Platform:** Web App (PWA / Installable Chrome App)
- **Hosting:** Vercel

## 1. Ringkasan Eksekutif & Tujuan

Membangun aplikasi tasklist pribadi yang cepat, privat, dan dapat digunakan sepenuhnya secara *offline* tanpa memerlukan pembuatan akun atau login. Seluruh data disimpan secara lokal di perangkat pengguna menggunakan IndexedDB, dilindungi oleh layar kunci otomatis (*auto-lock*) dengan kata sandi statis, serta dirancang dengan arsitektur *sync-ready* agar dapat dihubungkan ke layanan cloud (*auto-sync*) di masa mendatang.

### Tujuan Utama

- **Zero-Friction Access:** Pengguna tidak perlu registrasi; langsung bisa mencatat tugas setelah membuka kunci.
- **Privasi Lokal:** Data tidak dikirim ke server eksternal mana pun pada versi 1.0.
- **Native-like Experience:** Dapat di-install sebagai aplikasi desktop/mobile melalui Google Chrome dan berjalan lancar saat offline.
- **Future-Proof:** Struktur data siap untuk sinkronisasi multi-perangkat (v2.0) tanpa migrasi yang merusak data.

## 2. Target Pengguna & Skenario Penggunaan

**Target Pengguna:** Individu yang menginginkan catatan tugas cepat, ringan, dan privat tanpa terikat ekosistem akun pihak ketiga.

**Skenario Utama:**

1. Pengguna membuka aplikasi dari desktop/dock (sebagai Chrome App), memasukkan *static password*, dan langsung menambah/mencari tugas.
2. Pengguna meninggalkan laptop/tab selama beberapa menit; saat kembali, layar otomatis terkunci untuk menjaga privasi.
3. Pengguna kehilangan koneksi internet saat bepergian, namun tetap bisa menambah, mengedit, dan menandai tugas selesai.

## 3. Ruang Lingkup Fitur (Scope)

### 3.1 Fitur Wajib (MVP — v1.0)

| Kode | Fitur | Deskripsi & Kriteria Penerimaan (Acceptance Criteria) |
| --- | --- | --- |
| **F-01** | Manajemen Task (CRUD) | Pengguna dapat membuat (judul, deskripsi opsional), melihat daftar, mengedit, dan menghapus tugas. Penghapusan menggunakan *soft delete* (`deletedAt`). |
| **F-02** | Status & Filter Task | Pengguna dapat menandai tugas sebagai Selesai / Belum Selesai. Tersedia filter cepat: Semua, Aktif, dan Selesai. |
| **F-03** | Penyimpanan Lokal (IndexedDB) | Semua data disimpan di browser menggunakan Dexie.js. Data tidak hilang saat refresh halaman atau menutup browser. |
| **F-04** | Layar Kunci (Static Password) | Aplikasi terkunci secara default saat pertama kali dibuka. Input password di-hash dengan SHA-256 (Web Crypto API), lalu dicocokkan dengan hash di environment variable `NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH`. Variabel ini hanya berisi hash, bukan password asli, karena nilai `NEXT_PUBLIC_` ikut masuk ke bundle client. |
| **F-05** | Auto-Lock & Manual Lock | Aplikasi otomatis terkunci jika: (1) tab tidak aktif melewati batas waktu (default 5 menit), atau (2) tidak ada interaksi (*idle*). Tersedia tombol **Lock Now** manual di header. |
| **F-06** | PWA / Chrome App | Menyediakan `manifest.ts` (`display: standalone`), ikon 192x192 & 512x512, serta Service Worker agar bisa di-install dan berjalan penuh saat offline. |
| **F-07** | Pencarian Task | Pengguna dapat mencari tugas berdasarkan judul dan deskripsi, tanpa membedakan huruf besar/kecil. Jika ada beberapa kata, semuanya harus cocok (urutan bebas). Pencarian bekerja bersama filter F-02, dan kata pencarian dikosongkan saat aplikasi terkunci. |

### 3.2 Di Luar Ruang Lingkup v1.0 (Out of Scope / Roadmap v2.0)

- Registrasi/login multi-user.
- Sinkronisasi cloud *real-time* (*auto-sync* ke Supabase/Firebase) — hanya fondasi skema & repository yang disiapkan di v1.0.
- Kolaborasi tim / berbagi daftar tugas.
- Notifikasi push terjadwal dari server.

## 4. Alur Pengguna (User Flow)

### 4.1 Membuka Aplikasi (First Load / Refresh)

1. Sistem memeriksa status `isLocked` (default: `true`).
2. Layar menampilkan Lock Screen (komponen daftar task tidak di-render di DOM demi privasi).
3. Pengguna memasukkan password → Hash dicocokkan → Jika valid, buka layar utama Tasklist.

### 4.2 Aktivitas Normal

1. Pengguna menambah/mengedit/menghapus tugas → Tersimpan instan ke IndexedDB melalui `LocalTaskRepository` dengan `syncStatus: 'pending'`.
2. Timer idle terus di-reset selama ada interaksi (`mousemove`, `keydown`, `touchstart`).

### 4.3 Auto-Lock

Jika tab disembunyikan (`visibilitychange`) > 5 menit atau tidak ada aktivitas > 5 menit → Status berubah ke `isLocked = true` → UI langsung dikosongkan dan kembali ke Lock Screen.

## 5. Persyaratan Non-Fungsional (NFR)

- **Performa:** Interaksi CRUD lokal harus terasa instan (< 100ms). Skor Lighthouse Performance minimal 90+.
- **Kelayakan PWA:** Lulus uji install (Chrome Desktop & Android) dan uji offline (buka aplikasi, unlock, tambah & edit tugas tanpa koneksi) secara manual, sesuai kriteria di bagian 7.
- **Keamanan & Privasi:**
  - Tidak ada teks *plain-text password* di dalam kode UI/client.
  - Saat terkunci, elemen daftar tugas harus benar-benar di-*unmount* dari DOM (bukan sekadar diberi efek CSS blur).
- **Keandalan Offline:** Aplikasi harus dapat dimuat dan digunakan 100% tanpa koneksi internet setelah kunjungan pertama.
- **Kualitas Kode:** Menggunakan TypeScript strict mode, `zod` untuk validasi, dan pemisahan arsitektur (UI ↔ Repository ↔ IndexedDB).

## 6. Spesifikasi Data (Sync-Ready Schema)

Setiap record `Task` di dalam IndexedDB wajib memiliki struktur berikut untuk mendukung fitur *auto-sync* di masa depan:

```typescript
interface Task {
  id: string;               // UUID v4 (crypto.randomUUID())
  title: string;            // Wajib, minimal 1 karakter
  description?: string;     // Opsional
  isCompleted: boolean;     // Default: false
  createdAt: number;        // Unix timestamp (ms)
  updatedAt: number;        // Unix timestamp (ms) - dasar conflict resolution
  deletedAt: number | null; // Soft delete timestamp (null jika aktif)
  syncStatus: 'pending' | 'synced';
}
```

## 7. Metrik Keberhasilan (Success Criteria)

- [ ] Aplikasi dapat di-install melalui tombol Install di Google Chrome Desktop/Android dari URL produksi Vercel.
- [ ] Mematikan Wi-Fi/internet tidak mengganggu proses buka aplikasi, tambah tugas, edit tugas, maupun unlock layar.
- [ ] Pengujian manual *idle lock* dan *visibilitychange lock* berhasil mengunci layar sesuai durasi yang ditentukan.
- [ ] `npm run build` dan `npm run lint` berjalan sukses tanpa error di pipeline Vercel.

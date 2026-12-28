# Product Requirements Document (PRD)

- **Nama Proyek:** Task Kill For Me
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
| **F-08** | Catatan Waktu | Setiap tugas menampilkan tanggal dan jam dibuat serta selesai, dicatat otomatis. Membatalkan status selesai mengosongkan waktu selesai; mengedit judul atau deskripsi tidak mengubahnya. |
| **F-09** | Tab Resume | Pengguna dapat memilih hari, bulan, atau tahun untuk melihat jumlah tugas dibuat dan selesai, serta daftar tugas selesai per tanggal. Periode masa depan tidak bisa dipilih, dan tugas yang dihapus tidak dihitung. |
| **F-10** | Grup Task | Pengguna dapat membuat, mengganti nama, dan menghapus grup, serta memilih satu grup (opsional) saat menambah atau mengedit tugas. Daftar tugas ditampilkan per grup, dengan "Tanpa grup" paling bawah. Nama grup tidak boleh ganda. Menghapus grup tidak menghapus tugasnya. |
| **F-11** | Enkripsi Data Lokal | Isi tugas dan grup dienkripsi dengan AES-256-GCM sebelum ditulis ke IndexedDB. Kuncinya dilindungi password (PBKDF2) dan hanya ada di memori selama aplikasi terbuka. Tugas dari versi lama dienkripsi otomatis saat unlock pertama. |
| **F-12** | Ekspor & Impor | Pengguna dapat mengunduh semua tugas dan grup aktif sebagai satu file terenkripsi, lalu mengimpornya di browser atau perangkat lain dari tab Cadangan. Kuncinya diturunkan dari `NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH`. Impor menggabungkan data dan tidak pernah menghapus. |

### 3.2 Di Luar Ruang Lingkup v1.0 (Out of Scope / Roadmap v2.0)

- Registrasi/login multi-user.
- Sinkronisasi cloud *real-time* (*auto-sync* ke Supabase/Firebase) — hanya fondasi skema & repository yang disiapkan di v1.0.
- Kolaborasi tim / berbagi daftar tugas.
- Notifikasi push terjadwal dari server.

## 4. Alur Pengguna (User Flow)

### 4.1 Membuka Aplikasi (First Load / Refresh)

1. Sistem memeriksa status `isLocked` (default: `true`).
2. Layar menampilkan Lock Screen (komponen daftar task tidak di-render di DOM demi privasi).
3. Pengguna memasukkan password → Hash dicocokkan → Jika valid, kunci data dibuka dan layar utama Task Kill For Me ditampilkan.
4. Pada unlock pertama setelah versi enkripsi, tugas lama yang belum terenkripsi dienkripsi otomatis.
5. Jika password aplikasi sudah diganti, sistem meminta password lama satu kali sebelum membuka data.

### 4.2 Aktivitas Normal

1. Pengguna menambah/mengedit/menghapus tugas → Dienkripsi, lalu tersimpan instan ke IndexedDB melalui `LocalTaskRepository` dengan `syncStatus: 'pending'`.
2. Pengguna membuat grup dan memilihnya di form tugas → Daftar tugas tampil per grup.
3. Timer idle terus di-reset selama ada interaksi (`mousemove`, `keydown`, `touchstart`).

### 4.3 Auto-Lock

Jika tab disembunyikan (`visibilitychange`) > 5 menit atau tidak ada aktivitas > 5 menit → Status berubah ke `isLocked = true` → Kunci data dihapus dari memori → UI langsung dikosongkan dan kembali ke Lock Screen.

## 5. Persyaratan Non-Fungsional (NFR)

- **Performa:** Interaksi CRUD lokal harus terasa instan (< 100ms). Skor Lighthouse Performance minimal 90+.
- **Kelayakan PWA:** Lulus uji install (Chrome Desktop & Android) dan uji offline (buka aplikasi, unlock, tambah & edit tugas tanpa koneksi) secara manual, sesuai kriteria di bagian 7.
- **Keamanan & Privasi:**
  - Tidak ada teks *plain-text password* di dalam kode UI/client.
  - Saat terkunci, elemen daftar tugas harus benar-benar di-*unmount* dari DOM (bukan sekadar diberi efek CSS blur).
- **Keandalan Offline:** Aplikasi harus dapat dimuat dan digunakan 100% tanpa koneksi internet setelah kunjungan pertama.
- **Kualitas Kode:** Menggunakan TypeScript strict mode, `zod` untuk validasi, dan pemisahan arsitektur (UI ↔ Repository ↔ IndexedDB).

## 6. Spesifikasi Data (Sync-Ready Schema)

Setiap `Task` wajib memiliki struktur berikut untuk mendukung fitur *auto-sync* di masa depan:

```typescript
interface Task {
  id: string;               // UUID v4 (crypto.randomUUID())
  title: string;            // Wajib, minimal 1 karakter
  description?: string;     // Opsional
  groupId: string | null;   // null jika tanpa grup
  isCompleted: boolean;     // Default: false
  createdAt: number;        // Unix timestamp (ms)
  completedAt: number | null; // Waktu selesai (null jika belum selesai)
  updatedAt: number;        // Unix timestamp (ms) - dasar conflict resolution
  deletedAt: number | null; // Soft delete timestamp (null jika aktif)
  syncStatus: 'pending' | 'synced';
}

interface TaskGroup {
  id: string;
  name: string;             // Wajib, minimal 1 karakter
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  syncStatus: 'pending' | 'synced';
}
```

Di IndexedDB, hanya `id`, `updatedAt`, `deletedAt`, dan `syncStatus` yang terbaca. Field lain disimpan terenkripsi di `payload` (`iv` dan `ciphertext`). Tabel `vault` menyimpan kunci data yang sudah dienkripsi dengan password, beserta salt dan jumlah iterasi PBKDF2.

## 7. Metrik Keberhasilan (Success Criteria)

- [ ] Aplikasi dapat di-install melalui tombol Install di Google Chrome Desktop/Android dari URL produksi Vercel.
- [ ] Mematikan Wi-Fi/internet tidak mengganggu proses buka aplikasi, tambah tugas, edit tugas, maupun unlock layar.
- [ ] Pengujian manual *idle lock* dan *visibilitychange lock* berhasil mengunci layar sesuai durasi yang ditentukan.
- [ ] `npm run build` dan `npm run lint` berjalan sukses tanpa error di pipeline Vercel.

## 8. Catatan Implementasi v1.0

Terakhir diperbarui: 29 Desember 2026. URL produksi: <https://task-kill-for-me.vercel.app/>

### 8.1 Status

F-01 sampai F-11 sudah dibuat dan online. F-12 sudah dibuat dan lolos uji di build lokal, tetapi belum dirilis. Grup (F-10) dan enkripsi (F-11) dirilis pada 29 Desember 2026 (commit `7c8d612`). Kriteria di bagian 7 baru dicentang setelah diuji manual di URL produksi.

### 8.2 Keputusan

| Topik | Keputusan | Alasan |
| --- | --- | --- |
| Password | Hanya hash SHA-256 yang disimpan, di `NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH` | Password harus bisa diperiksa di browser saat offline, sehingga awalan `NEXT_PUBLIC_` wajib ada |
| Service worker | Memakai `@serwist/turbopack`, bukan `@serwist/next` | Next.js 16 mem-build dengan Turbopack |
| Navigation preload | Dimatikan | Membuat Firefox gagal membuka aplikasi saat offline |
| Status kunci | Berlaku per tab | Lock Now di satu tab tidak mengunci tab lain |
| Nama database | Tetap `tasklist` meski nama aplikasi berubah | Menggantinya membuat tugas yang sudah tersimpan tidak muncul |
| Waktu selesai tugas lama | Diisi dari perubahan terakhir tugas (`updatedAt`) saat database naik ke versi 2 | Sebelum F-08 waktu selesai tidak pernah dicatat, jadi ini hanya perkiraan |
| Periode Resume | Dihitung menurut zona waktu perangkat | Hari dimulai tengah malam waktu setempat |
| Tampilan | Hijau tua dengan garis coret oranye kemerahan; mode gelap mengikuti perangkat | Mengikuti nama aplikasi: tugas selesai dicoret |
| Kunci enkripsi | Data memakai kunci acak, dan kunci itu dienkripsi dengan password | Ganti password tidak perlu mengenkripsi ulang semua data |
| Ganti password | Setelah password di Vercel diganti, aplikasi meminta password lama satu kali di setiap browser yang menyimpan tugas | Data lama hanya bisa dibuka dengan password lama |
| Hapus grup | `groupId` pada tugas tidak diubah; grup yang sudah dihapus dianggap tanpa grup | Tetap benar jika nanti perangkat lain menambah tugas ke grup yang sudah dihapus |
| Impor cadangan | Versi dengan `updatedAt` terbaru dipakai, tugas yang sudah dihapus dipulihkan, dan grup dengan nama sama dilebur | Mengimpor cadangan lama tidak menimpa perubahan baru, dan tugas yang terhapus bisa dikembalikan |

### 8.3 Batasan yang Diketahui

- Kekuatan enkripsi bergantung pada password. Hash SHA-256 password terlihat di kode situs dan bisa ditebak secara offline dengan cepat, jadi gunakan password panjang dan acak yang tidak dipakai di tempat lain.
- Password yang lupa tidak bisa dipulihkan, dan tugas yang terenkripsi dengannya ikut hilang.
- Jumlah record, waktu perubahan terakhir, dan waktu penghapusan tetap terbaca di IndexedDB. Sisa data versi lama yang belum terenkripsi bisa bertahan di disk sampai browser membersihkannya.
- Tugas hanya ada di browser tempat tugas dibuat. Menghapus data situs menghapus semua tugas, kecuali yang sudah diekspor. Cadangan harus dibuat manual.
- Kunci file cadangan ada di bundle client. Siapa pun yang punya file dan bisa membuka situs dapat mendekripsinya tanpa password, jadi file harus disimpan di tempat pribadi.
- Cadangan hanya bisa dibuka oleh build dengan hash password yang sama. Setelah ganti password, buat cadangan baru.
- Teks yang belum disimpan hilang saat aplikasi terkunci. Form edit juga tertutup jika tugasnya tidak lagi cocok dengan filter atau pencarian.
- Setelah deploy baru, kunjungan pertama masih menampilkan versi lama sampai halaman dimuat ulang. Ini juga berlaku saat mengganti password, yang membutuhkan Redeploy di Vercel.

### 8.4 Hasil Uji

| Uji | Lingkungan | Hasil |
| --- | --- | --- |
| Tambah, edit, hapus, selesai, filter, pencarian | Build lokal, Chrome & Firefox | Lolos |
| Buka aplikasi, unlock, dan tambah tugas saat offline | Build lokal, Chrome & Firefox (sebelum redesain) | Lolos |
| Buka aplikasi dan unlock saat offline | Build lokal, Chrome & Firefox (setelah redesain) | Lolos |
| Auto-lock 5 menit | Build lokal, jam dipercepat 100 kali | Lolos |
| Catatan waktu, Resume per hari/bulan/tahun, dan data dari versi lama | Build lokal, Chrome & Firefox | Lolos |
| Grup tugas, enkripsi, migrasi tugas lama, dan ganti password | Build lokal, browser bawaan Claude (Chromium) | Lolos |
| Ekspor, impor, pemulihan, grup bernama sama, dan file rusak | Build lokal, browser bawaan Claude (Chromium) | Lolos |
| Syarat install Chrome | Produksi, sebelum redesain | Terpenuhi |
| Lighthouse Performance, layar kunci | Produksi sebelum redesain; build lokal setelah redesain | 100 (mobile & desktop) |

### 8.5 Belum Diuji

- [ ] Unlock dengan password asli di URL produksi, termasuk enkripsi tugas lama.
- [ ] Grup dan enkripsi di Firefox, serta saat offline.
- [ ] Ekspor dan impor di Firefox dan Android, serta di URL produksi.
- [ ] Install di Chrome Desktop dan Android.
- [ ] Offline di URL produksi, termasuk tambah dan edit tugas.
- [ ] Auto-lock dengan menunggu 5 menit sungguhan.

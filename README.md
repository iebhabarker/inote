# iNOTE

Aplikasi catatan bergaya Notion. Tidak perlu instalasi.

**Created by Ibad.Surachman**

## Versi

Nomor versi tampil di kiri bawah sidebar (misalnya **iNOTE v1.8.0**) dan di menu ruang kerja.
Bandingkan angka ini di PC dan laptop untuk memastikan keduanya sudah memakai versi terbaru.
Kalau Sinkronisasi Google Drive aktif, iNOTE otomatis memberi tahu bila perangkat lain memakai versi
yang lebih baru (tanda **⬆ Versi baru tersedia**). Klik tanda itu untuk melihat cara update.

## Memasang di PC

1. Klik dua kali **`Pasang di PC.bat`** (cukup sekali).
2. Ikon **iNOTE** muncul di Desktop dan Start Menu. Klik kanan di Start Menu → *Pin to taskbar* bila ingin.
3. Buka lewat ikon itu. Catatan terbuka di jendelanya sendiri seperti aplikasi biasa, tanpa tab browser.
   Di belakangnya berjalan server kecil yang tersembunyi dan otomatis berhenti beberapa detik setelah jendela Catatan ditutup.

Untuk melepas pintasan:
`powershell -ExecutionPolicy Bypass -File install.ps1 -Uninstall` (catatan Anda tidak ikut terhapus).

Catatan:
- Jendela aplikasi memakai Microsoft Edge (bawaan Windows) dengan profil khusus di
  `%LOCALAPPDATA%\Catatan\profil-browser`, tempat catatan Anda disimpan. Jika Edge tidak ada, Chrome yang dipakai.
- Jangan pindahkan atau ganti nama folder aplikasi ini setelah memasang. Kalau terpaksa, jalankan `Pasang di PC.bat` lagi.
- `index.html` masih bisa dibuka langsung, tetapi catatannya tersimpan terpisah dan tanpa sinkronisasi.
  Untuk memindahkan catatan: **menu ruang kerja (kiri atas) → Ekspor cadangan**, lalu di aplikasi **Impor cadangan**.

## Memakai di iPhone

iNOTE bisa dipasang di iPhone seperti aplikasi (ikon di Home Screen, layar penuh, tetap bisa dibuka saat offline).
Syaratnya iNOTE dibuka dari alamat **https** online (bukan dari PC), lalu:

1. Buka alamat iNOTE di **Safari** (harus Safari, bukan Chrome).
2. Ketuk tombol **Bagikan** (kotak dengan panah ke atas) di bawah layar.
3. Gulir ke bawah, ketuk **Tambah ke Layar Utama** (*Add to Home Screen*), lalu **Tambah**.
4. Buka iNOTE dari ikon di Home Screen. Ketuk ☰ kiri atas → **Sinkronisasi**, tempel Client ID yang sama, lalu **Hubungkan Google Drive**.

Sekali saja di Google Cloud: buka [Clients](https://console.cloud.google.com/auth/clients) → klik client iNOTE →
**Authorized JavaScript origins** → **Add URI** → isi alamat iNOTE online (misalnya `https://namaanda.github.io`, tanpa garis miring di akhir) → **Save**.
Alamat `http://localhost:5531` jangan dihapus, supaya versi PC tetap jalan.

Di iPhone tidak ada Ctrl + S; sinkronisasi tetap otomatis beberapa detik setelah mengetik.
Pratinjau judul link (Bookmark/Sebut) hanya lengkap di PC, karena butuh server kecil iNOTE.

## Mengunci halaman dengan kata sandi

Buka halaman, klik **⋯** (kanan atas), lalu pilih **Kunci dengan kata sandi**.

- Isi halaman dienkripsi (AES-256). Isinya tidak bisa dibaca di penyimpanan browser, file cadangan,
  maupun file Google Drive tanpa kata sandi. Judul dan ikon tetap terlihat di sidebar.
- Halaman otomatis terkunci lagi saat Anda pindah ke halaman lain atau menutup aplikasi.
  Bisa juga dikunci langsung dengan tombol **Kunci** di kanan atas.
- Dari menu **⋯** yang sama, kata sandi bisa diubah atau dihapus.
- Sub-halaman tidak ikut terkunci; kunci masing-masing bila perlu.
- **Jika kata sandi lupa, isi halaman tidak bisa dipulihkan.**
- Opsi **Hanya baca (kunci edit)** berbeda: hanya mencegah halaman teredit tanpa sengaja, tanpa kata sandi.

## Warna halaman

Klik **⋯** (kanan atas) → **Warna halaman**, atau menu ruang kerja (logo iNOTE kiri atas) → **Warna halaman**, lalu pilih:
**Kuning** (bawaan, #FAF0B2), **Terang** (putih), atau **Gelap**.
Pilihan ini berlaku untuk **semua halaman** sekaligus (seperti mode gelap/terang), juga untuk Kertas bergaris.

## Memilih semua blok

Tekan **Ctrl + A** sekali untuk memilih teks di baris yang sedang diketik, lalu **Ctrl + A** sekali lagi
untuk memilih **semua blok** di halaman (tersorot biru). Setelah itu:
**Delete/Backspace** = hapus (bisa dibatalkan), **Ctrl + C** = salin, **Ctrl + X** = potong, **Esc** = batal.
Blok yang disalin bisa ditempel (Ctrl + V) di halaman lain dan akan menjadi blok lagi.

## Tabel

- Arahkan mouse ke tabel: muncul bilah **+** di kanan (kolom) dan di bawah (baris).
  **Klik** untuk menambah satu, **tarik** untuk menambah atau menghapus beberapa sekaligus.
  Saat ditarik balik, hanya kolom/baris **kosong** yang dihapus, jadi isi tabel aman.
- **Lebar kolom**: arahkan mouse ke garis batas kolom sampai muncul garis biru, lalu tarik.

## Menempel tautan (link)

Saat menempel link `http…` di sebuah baris, muncul menu **Tempel sebagai**:
- **Sebut**: label kecil berisi ikon situs + judul halaman, bisa diklik.
- **Bookmark**: kartu pratinjau (judul, deskripsi, gambar).
- **Sematkan**: tampil langsung, misalnya YouTube, Reels/post Instagram, TikTok, Spotify, Vimeo, Google Docs/Drive, Figma, gambar & video.
- **URL**: tautan biasa.

Pilih dengan klik, atau ↑/↓ lalu Enter. Esc atau lanjut mengetik = tetap URL biasa.
Kalau ada teks yang disorot saat menempel link, teks itu langsung dijadikan tautan.
Judul & gambar pratinjau diambil oleh server kecil Catatan, jadi buka aplikasi lewat ikon **iNOTE**.
Beberapa situs (misalnya Instagram) tidak membagikan judul ke pengunjung yang belum login, jadi judulnya hanya nama situs.
Bookmark dan Sematkan juga tersedia lewat `/bookmark` dan `/sematkan`.

## Menyorot teks lintas baris

Seret mouse dari satu baris ke baris lain untuk menyorot teks melewati banyak blok.
Lalu: **Ctrl + C / Ctrl + X** (salin/potong dengan format), **Delete/Backspace** (hapus; baris awal & akhir
digabung), atau **langsung ketik** untuk mengganti. **Esc** atau klik di mana saja untuk batal.

## Simpan & sinkron dengan Ctrl + S

Catatan selalu tersimpan otomatis, tetapi tekan **Ctrl + S** kapan saja untuk **menyimpan dan langsung
menyinkronkan ke Google Drive** tanpa menunggu. Muncul pemberitahuan **Tersimpan & tersinkron ke Google Drive ✓**.
- Kalau sinkronisasi belum aktif, catatan tetap tersimpan di perangkat ini dan muncul tombol **Aktifkan**.
- Kalau sesi Google sudah berakhir, iNOTE langsung meminta masuk ulang lalu menyinkronkan.
- Kalau sedang offline, catatan tersimpan di perangkat dan disinkronkan otomatis saat online lagi.

## Undo & Redo

**Ctrl + Z** membatalkan perubahan terakhir di halaman: ketikan, warna, tebal/miring, ubah jenis blok,
hapus/pindah/tempel blok, judul, dll. **Ctrl + Y** atau **Ctrl + Shift + Z** mengulanginya lagi.
Riwayat ini per halaman dan hilang saat aplikasi ditutup (catatannya sendiri tetap tersimpan).

## Salin-tempel dengan format

Saat menempel (Ctrl + V), format ikut terbawa: **tebal**, *miring*, garis bawah, coret, kode, tautan,
warna teks & warna latar, juga jenis blok (judul, daftar, kotak centang, tabel, dll.).
Berlaku untuk salinan dari Catatan sendiri, situs web, Google Docs, maupun Word.
Warna dari luar disesuaikan ke palet Catatan agar tetap rapi di mode terang & gelap.
Skrip dan tautan berbahaya otomatis dibuang. Ingin tempel tanpa format? Gunakan **Ctrl + Shift + V**.

## Templat Buku (kertas bergaris)

Sidebar → **Templat** → **Buku (kertas bergaris)**. Halaman tampil seperti buku tulis: kertas berwarna #FAF0B2 (tetap terang di mode gelap),
garis horizontal, dan garis margin merah di kiri. Tulisan selalu pas di atas garis, juga setelah callout, gambar, tabel, Kanban, dan kode.
Latar bergaris bisa dinyalakan/dimatikan di halaman mana pun lewat **⋯ → Kertas bergaris**.

## Templat Password

Sidebar → **Templat** → **Password (simpan akun & kata sandi)**, atau ketik `/password` di halaman mana pun.

- Tabel berisi akun: Nama, Username, Password, Alamat, Kategori, Diperbarui. Klik barisnya untuk membuka detail di panel samping.
- Di panel samping: 👁️ tampilkan/sembunyikan, tombol salin, ↗ buka situs, dan catatan.
- Setelah templat dibuat, aplikasi langsung menawarkan **mengunci halaman dengan kata sandi**. Sebaiknya diterima,
  supaya semua isi halaman terenkripsi.
- Kata sandi tidak ikut muncul di pencarian dan tidak ikut diekspor ke Markdown.

## Menyiapkan sinkronisasi Google Drive (sekali saja)

Google mewajibkan setiap aplikasi punya "Client ID" sendiri. Gratis, sekitar 10 menit:

1. Buka [Google Cloud Console](https://console.cloud.google.com/projectcreate) dan buat proyek baru, misalnya `Catatan`.
2. Aktifkan [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com) untuk proyek itu.
3. Buka [Google Auth Platform](https://console.cloud.google.com/auth/overview) → **Get started**:
   isi nama aplikasi dan email Anda, pilih **External**, lalu selesaikan.
   Di menu **Audience → Test users**, klik **Add users** dan masukkan email Google Anda.
4. Buka [Clients](https://console.cloud.google.com/auth/clients) → **Create client**:
   - Application type: **Web application**
   - Authorized JavaScript origins: **`http://localhost:5531`**
   - Klik **Create**, lalu salin **Client ID** (berakhiran `.apps.googleusercontent.com`).
5. Di aplikasi iNOTE, klik **Sinkronisasi** (kiri bawah sidebar), tempel Client ID, lalu klik
   **Hubungkan Google Drive** dan login dengan akun Google Anda.
   Jika Google menampilkan "Google hasn't verified this app", klik **Continue**. Itu normal untuk aplikasi pribadi.

Ulangi langkah 5 di setiap komputer lain (Client ID yang sama bisa dipakai, dan folder aplikasinya bisa disalin apa adanya).

## Cara kerja sinkronisasi

- Semua catatan disimpan sebagai satu file **`catatan-notion-data.json`** di Google Drive Anda.
  Aplikasi hanya bisa mengakses file yang dibuatnya sendiri, bukan file Drive Anda yang lain.
- Sinkronisasi berjalan otomatis beberapa detik setelah ada perubahan, setiap menit, dan saat tab dibuka kembali.
- Jika halaman yang sama diubah di dua komputer, versi yang paling akhir diubah yang dipakai.
- Login Google berlaku sekitar 1 jam. Setelah itu tombol sidebar berubah menjadi **"Masuk ulang ke Google"**; cukup klik sekali.
- Saat offline, catatan tetap tersimpan di browser dan akan disinkronkan saat online lagi.

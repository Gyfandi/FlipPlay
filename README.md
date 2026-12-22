# FlipPlay - Modul 6 Pemrograman Web

FlipPlay adalah aplikasi katalog **Anime, Manga, dan Light Novel**. Project ini mengembangkan REST API Laravel dari Demo Modul 5 dengan frontend berbasis JavaScript dan Vite. Modul 6 berfokus pada autentikasi JWT, otorisasi berdasarkan role, integrasi API, pengelolaan konten melalui Creator Studio, serta upload gambar cover.

## Fitur aplikasi

### Pengguna
- Registrasi akun baru. Akun yang didaftarkan melalui aplikasi otomatis memiliki role `user`.
- Login dan logout menggunakan JWT.
- Token dan informasi role disimpan pada `localStorage` browser.
- Melihat katalog media yang datanya diambil dari REST API Laravel.
- Melihat cover media jika tersedia.

### Creator
- Mengakses menu dan halaman Creator Studio setelah login dengan role `creator`.
- Melihat daftar konten yang dikelola.
- Menambahkan Anime, Manga, atau Light Novel.
- Mengubah data media yang sudah ada (judul, jenis, tahun rilis, dan detail). Cover dapat diganti secara opsional.
- Menghapus media.
- Mengunggah cover JPG, JPEG, PNG, atau WEBP dengan ukuran maksimal 10 MB.

### Integrasi dan penanganan kondisi
- Request ke endpoint terlindungi mengirim JWT melalui header `Authorization: Bearer`.
- Pemeriksaan role dilakukan di backend menggunakan middleware, bukan hanya dengan menyembunyikan menu frontend.
- Penanganan respons 401 dan 403, validasi 422 per field, loading state, serta pencegahan submit berulang.
- Upload file menggunakan `FormData`; browser mengatur `multipart/form-data` boundary secara otomatis.

## Teknologi

| Bagian | Teknologi |
|---|---|
| Backend | PHP 8.2+, Laravel 12 |
| Autentikasi API | JWT (`php-open-source-saver/jwt-auth`) |
| Frontend | JavaScript ES Modules, HTML, CSS, Vite 6 |
| Database | SQLite (default konfigurasi contoh) atau MySQL |
| API | REST, JSON, dan multipart/form-data |

## Struktur project

```text
flipplay_mod6/
├── app/                         # Controller, model, middleware, dan logic backend
├── bootstrap/                   # Bootstrap aplikasi Laravel
├── config/                      # Konfigurasi Laravel, JWT, CORS, dan storage
├── database/
│   ├── migrations/              # Struktur tabel
│   └── seeders/                 # Akun demo user dan creator
├── frontend/
│   ├── src/
│   │   ├── api.js               # Konfigurasi API, token, dan helper request
│   │   ├── main.js              # Halaman, autentikasi, katalog, Creator Studio
│   │   └── style.css            # Tampilan aplikasi
│   ├── .env.example
│   └── package.json
├── postman/
│   ├── FlipPlay-Modul-5.postman_collection.json
│   └── FlipPlay-Modul-6.postman_collection.json
├── public/                      # Public assets dan target symbolic link storage
├── routes/api.php               # Definisi endpoint API
├── storage/app/public/media/    # File cover yang diunggah
├── API.md                       # Dokumentasi endpoint API
├── .env.example                 # Contoh konfigurasi backend
└── README.md
```

## Persyaratan

Pastikan perangkat sudah memiliki:
- PHP 8.2 atau lebih baru.
- Composer.
- Node.js 20 atau lebih baru dan npm.
- SQLite atau MySQL.

## Instalasi dan menjalankan backend

Jalankan perintah dari direktori utama project (`flipplay_mod6`).

1. Install dependency PHP:

   ```bash
   composer install
   ```

2. Buat file konfigurasi `.env`.

   **Windows PowerShell:**
   ```powershell
   Copy-Item .env.example .env
   ```

   **macOS/Linux:**
   ```bash
   cp .env.example .env
   ```

3. Buat application key dan JWT secret:

   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```

4. Atur database pada `.env`.

   **SQLite (konfigurasi default):** buat file database jika belum tersedia.

   PowerShell:
   ```powershell
   New-Item -ItemType File -Force database/database.sqlite
   ```

   Pastikan konfigurasi berikut aktif:
   ```env
   DB_CONNECTION=sqlite
   ```

   **MySQL:** buat database, misalnya `flipplay_db`, kemudian sesuaikan `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD`.

5. Jalankan migration dan seeder akun demo:

   ```bash
   php artisan migrate --seed
   ```

6. Siapkan akses file cover melalui symbolic link Laravel:

   ```bash
   php artisan storage:link
   ```

   File cover publik disimpan di `storage/app/public/media` dan diakses melalui URL `/storage/media/...`. Jika `public/storage` sudah terlanjur ada sebagai folder biasa dan bukan symbolic link, hapus folder/link yang keliru tersebut terlebih dahulu, lalu jalankan kembali `php artisan storage:link`. Pastikan file asli di `storage/app/public` tidak ikut terhapus.

7. Jalankan server Laravel:

   ```bash
   php artisan serve
   ```

   Backend berjalan pada `http://127.0.0.1:8000`, sedangkan endpoint API menggunakan prefix `/api`.

## Instalasi dan menjalankan frontend

Buka terminal baru, lalu masuk ke direktori frontend:

```bash
cd frontend
```

Salin file environment:

**Windows PowerShell:**
```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**
```bash
cp .env.example .env
```

Atur alamat API pada `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Install dependency dan jalankan Vite:

```bash
npm install
npm run dev
```

Buka alamat frontend yang ditampilkan Vite, umumnya `http://localhost:5173`. Backend Laravel harus tetap berjalan pada terminal terpisah.

### Build frontend

Untuk memeriksa/build versi production:

```bash
npm run build
```

Untuk menjalankan preview hasil build:

```bash
npm run preview
```

Jika frontend di-deploy secara terpisah, atur `VITE_API_BASE_URL` ke alamat API backend production. Untuk Vercel, gunakan `frontend` sebagai Root Directory, `npm run build` sebagai Build Command, dan `dist` sebagai Output Directory. Sesuaikan juga origin frontend pada konfigurasi CORS backend.

## Akun demo

Seeder membaca nilai kredensial dari `.env` backend. Nilai default:

| Role | Email | Password |
|---|---|---|
| User | `user@gmail.com` | `User123!` |
| Creator | `creator@flipplay.test` | `Creator123!` |

Jalankan `php artisan db:seed` untuk membuat atau memperbarui akun demo. Registrasi dari halaman aplikasi selalu menghasilkan role `user`; role `creator` disediakan melalui seeder. Kredensial default ditujukan untuk pengujian lokal, bukan deployment publik.

## Alur penggunaan dan demo

1. Jalankan backend Laravel dan frontend Vite.
2. Registrasikan akun baru atau login menggunakan akun demo User.
3. Pastikan katalog publik tampil dan menu Creator Studio tidak tersedia untuk role `user`.
4. Uji akses langsung ke halaman Creator Studio dengan akun `user`; akses harus ditolak/dialihkan oleh frontend, dan endpoint Creator tetap dilindungi middleware backend.
5. Logout, lalu login menggunakan akun `creator`.
6. Buka Creator Studio dan buat media baru. Isi judul, jenis media, tahun rilis, detail sesuai jenis, dan pilih cover jika diperlukan.
7. Pastikan media baru tampil pada daftar Creator Studio dan katalog publik, termasuk gambar cover.
8. Gunakan tombol **Edit** untuk mengubah data media. Saat mengedit, pilih cover baru hanya jika ingin mengganti cover yang sudah ada; simpan perubahan.
9. Gunakan tombol hapus untuk menghapus media dan pastikan perubahan tercermin pada katalog.
10. Uji logout, token tidak valid/kedaluwarsa, validasi form, serta akses endpoint tanpa role yang sesuai.

## Konfigurasi CORS

Backend menggunakan variabel `FRONTEND_URL` pada `.env` untuk menentukan origin frontend yang diizinkan. Nilai default mencakup:

```env
FRONTEND_URL=http://localhost:5173,http://127.0.0.1:5173
```

Jika frontend dijalankan pada port atau domain lain, tambahkan origin tersebut ke `FRONTEND_URL`, kemudian bersihkan cache konfigurasi:

```bash
php artisan config:clear
```

Tuliskan origin tanpa slash di bagian akhir.

## Dokumentasi API dan Postman

- [`API.md`](API.md): daftar endpoint, autentikasi, role, field request, upload, dan status respons.
- `postman/FlipPlay-Modul-6.postman_collection.json`: collection untuk menguji endpoint Modul 6.
- Base URL lokal Postman: `http://127.0.0.1:8000/api`.

Import collection Modul 6 ke Postman. Jalankan request register/login sesuai kebutuhan, lalu gunakan token hasil login untuk request yang membutuhkan autentikasi. Endpoint Creator Studio hanya dapat digunakan oleh akun dengan role `creator`.

## Catatan implementasi

- Backend Laravel melanjutkan API dan model dari project Demo Modul 5.
- Frontend berada di folder terpisah agar dapat dijalankan dan di-deploy secara independen.
- Operasi update dari frontend mengirim `POST` dengan field `_method=PATCH` bersama `FormData` agar upload file dan method spoofing Laravel dapat digunakan dalam satu request. Secara REST, endpoint yang dituju adalah resource `PATCH /api/creator/studio/media/{id}`.
- Token JWT disimpan di `localStorage` untuk memenuhi kebutuhan pembelajaran Modul 6. Untuk aplikasi production, pertimbangkan cookie `HttpOnly`, HTTPS, perlindungan XSS, pembatasan CORS, dan pengelolaan secret yang aman.
- Otorisasi Creator tetap divalidasi oleh backend melalui middleware `role:creator`. Pengaturan tampilan menu di frontend bukan pengganti pemeriksaan izin di server.

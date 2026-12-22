# FlipPlay API Documentation (Modul 6)

**Base URL lokal:** `http://127.0.0.1:8000/api`  
**Format:** JSON, kecuali request upload yang menggunakan `multipart/form-data`.  
**Header umum:** `Accept: application/json`  
**Protected route:** `Authorization: Bearer <access_token>`.

## Authentication

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/auth/register` | Tidak | Publik | Registrasi akun baru. Role otomatis `user`. |
| POST | `/auth/login` | Tidak | Publik | Login dan memperoleh JWT (`access_token`) serta data user. |
| GET | `/auth/me` | Bearer | `user`, `creator` | Mengambil profil pengguna aktif. |
| POST | `/auth/logout` | Bearer | `user`, `creator` | Logout dan blacklist token aktif. |

### Register body (JSON)

```json
{
  "name": "Pengguna FlipPlay",
  "email": "user@example.com",
  "password": "Password123!",
  "password_confirmation": "Password123!"
}
```

### Login body (JSON)

```json
{ "email": "creator@flipplay.test", "password": "Creator123!" }
```

Login berhasil mengembalikan `access_token`, `token_type`, `expires_in`, dan `user` (termasuk `role`). Registrasi publik selalu menghasilkan role `user`; role `creator` disediakan melalui seeder.

## Public catalogue

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/media` | Tidak | Publik | Mengambil katalog FlipPlay. |
| GET | `/media/{id}` | Tidak | Publik | Mengambil detail media. |

Respons daftar media berbentuk Laravel Resource Collection dengan array `data`. Setiap item dapat memuat `id`, `title`, `type`, `release_year`, `image_path`, `image_url`, dan detail jenis media.

## Creator Studio

Semua endpoint berikut membutuhkan JWT valid dan role `creator`.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| GET | `/creator/studio/media` | Bearer | `creator` | Mengambil konten untuk dikelola Creator. |
| POST | `/creator/studio/media` | Bearer | `creator` | Menambahkan konten, termasuk file cover opsional. |
| GET | `/creator/studio/media/{id}` | Bearer | `creator` | Mengambil detail konten. |
| PUT/PATCH | `/creator/studio/media/{id}` | Bearer | `creator` | Memperbarui konten. |
| DELETE | `/creator/studio/media/{id}` | Bearer | `creator` | Menghapus konten. |

### Body tambah konten

Kirim sebagai `multipart/form-data` dengan field:

| Field | Wajib | Keterangan |
|---|---|---|
| `title` | Ya | Judul unik, maksimal 255 karakter. |
| `type` | Ya | `anime`, `manga`, atau `light_novel`. |
| `release_year` | Ya | Integer 1900-2100. |
| `anime_detail[episodes]` | Jika anime | Jumlah episode, minimal 1. |
| `manga_detail[volumes]` | Jika manga | Jumlah volume, minimal 1. |
| `light_novel_detail[chapters]` | Jika light novel | Jumlah chapter, minimal 1. |
| `image` | Tidak | JPG/JPEG/PNG/WEBP, maksimal 10 MB. |

Jangan menetapkan header `Content-Type` secara manual untuk `FormData`; browser akan menambahkan multipart boundary. URL gambar yang dapat ditampilkan frontend dikembalikan pada properti `image_url`.

## Status response penting

| Status | Makna | Penanganan frontend |
|---|---|---|
| 200 | Berhasil | Tampilkan data/pesan berhasil. |
| 201 | Data dibuat | Perbarui katalog. |
| 401 | Token tidak valid/kedaluwarsa atau belum login | Hapus sesi lokal dan arahkan ke login. |
| 403 | Role tidak memiliki izin | Tampilkan pesan akses ditolak. |
| 404 | Data/endpoint tidak ditemukan | Tampilkan pesan data tidak ditemukan. |
| 422 | Validasi gagal | Tampilkan pesan pada field terkait. |
| 500 | Kesalahan server | Tampilkan pesan umum, cek log backend. |

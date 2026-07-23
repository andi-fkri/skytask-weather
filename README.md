# Aplikasi Task Manager REST API dengan Integrasi Cuaca Open-Meteo

Aplikasi backend REST API dan Web Dashboard modern yang dibangun untuk memenuhi kebutuhan **Tes Teknikal — Backend Developer / Full-stack Developer**. Setiap tugas (task) yang dibuat terhubung dengan lokasi kota (`location_name` / `city`), dan informasi cuaca terkini (real-time) dari API Open-Meteo akan otomatis diambil dan disimpan ke dalam data tugas tersebut.

---

## 🚀 Teknologi yang Digunakan (Tech Stack)

- **Runtime & Bahasa**: Node.js (v20+) dengan TypeScript
- **Framework**: Express.js
- **Database**: MySQL / SQLite (via `mysql2` & Prisma Client)
- **Autentikasi**: JWT (`jsonwebtoken`) + Hashing Password (`bcrypt`)
- **API Cuaca Eksternal**: Open-Meteo (Geocoding API & Weather Forecast API)
- **Pengujian (Testing)**: Jest + Supertest (11 Unit Tests Pass)
- **DevOps**: Docker & Docker Compose
- **Antarmuka Web (UI)**: HTML5, Modern Glassmorphism CSS, JavaScript (Vanilla JS)

---

## 🧠 Keputusan Teknis & Penjelasan Arsitektur

### A. Pendekatan Sesi & Logout
JSON Web Token (JWT) bersifat *stateless*. Pada aplikasi ini, endpoint `/auth/logout` menerima request dengan Bearer Token yang valid, mengembalikan respon `200 OK`, dan instruksi dilakukan di sisi klien:
- **Pembersihan Token Sisi Klien**: Aplikasi frontend langsung menghapus token yang tersimpan di `localStorage` saat pengguna mengklik Logout.
- **Revokasi Token (Opsional)**: Untuk sistem enterprise yang membutuhkan invalidasi server-side instan, Redis memori / tabel daftar hitam (blacklist) dapat digunakan. Pada proyek ini, penghapusan token di klien dipadukan dengan masa kadaluarsa (expiration) JWT 7 hari dipilih demi kesederhanaan tanpa ketergantungan Redis luar.

### B. Integrasi Cuaca Open-Meteo & Toleransi Kesalahan (Fault Tolerance)
1. **Pencarian Koordinat (Geocoding)**: `GET https://geocoding-api.open-meteo.com/v1/search?name={city}`. Mengubah nama kota input menjadi Latitude & Longitude. Jika kota tidak ditemukan, koordinat default atau pesan sesuai dikembalikan.
2. **Prakiraan Cuaca (Forecast)**: `GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true`.
3. **Transformasi Data**: Respon mentah dari Open-Meteo ditransformasikan menjadi JSON yang rapi:
   ```json
   {
     "city": "Makassar",
     "temperatureCelsius": 28.6,
     "condition": "Overcast",
     "windSpeedKmh": 12.4,
     "fetchedAt": "2026-07-23T01:30:00Z"
   }
   ```
4. **Resiliensi / Fallback**: Jika server API Open-Meteo mengalami *downtime* atau *timeout*, proses pembuatan tugas **tetap berhasil disimpan** dengan data cuaca bawaan/fallback sehingga kegagalan pihak ketiga tidak akan merusak fungsi utama pembuat tugas.

### C. Penanganan Error (Error Handling Standard)
Semua error ditangani secara konsisten dan mengembalikan respon berformat JSON standar:
```json
{
  "success": false,
  "message": "Deskripsi pesan error"
}
```
- **400 Bad Request**: Input validasi tidak lengkap (email tidak valid, password terlalu pendek, judul/kota kosong).
- **401 Unauthorized**: Token tidak ada, token kadaluarsa, atau email/password salah saat login.
- **403 Forbidden**: Mencoba mengubah atau menghapus tugas milik pengguna lain.
- **404 Not Found**: ID tugas tidak ditemukan.
- **500 Internal Server Error**: Penanganan kesalahan tak terduga server tanpa membocorkan stack trace sensitif.

---

## ⚡ Cara Instalasi & Menjalankan Proyek

### Prasyarat (Prerequisites)
- Node.js (v18 atau v20+)
- npm / yarn
- MySQL Server / XAMPP (jika menggunakan MySQL)

### 1. Clone Repository & Install Dependency
```bash
git clone <url-repository-anda>
cd task-manager-weather
npm install
```

### 2. Konfigurasi Environment Variable
Salin file `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
Isi file `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=task_manager_weather
JWT_SECRET=supersecretkey_taskmanager_openmeteo_2026
```

### 3. Inisialisasi Database
Jika menggunakan MySQL, buat database bernama `task_manager_weather` atau jalankan file [`schema.sql`](file:///c:/Users/afikr/.gemini/antigravity-ide/scratch/task-manager-weather/schema.sql).
Atau jalankan aplikasi, sistem akan otomatis melakukan penciptaan tabel via `initDb()`.

### 4. Jalankan Mode Pengembang (Development)
```bash
npm run dev
```
Buka browser dan akses **[http://localhost:5000](http://localhost:5000)** untuk melihat Web Dashboard Task Manager.

### 5. Jalankan Pengujian (Unit Testing)
```bash
npm test
```

### 6. Build & Jalankan Mode Produksi
```bash
npm run build
npm start
```

---

## 🐳 Konfigurasi Docker (Opsional)

Untuk menjalankan seluruh aplikasi menggunakan container Docker:

```bash
docker-compose up --build -d
```
Aplikasi dapat diakses di `http://localhost:5000`.

---

## 🧪 Hasil Pengujian (Unit Tests)

```text
PASS tests/auth.test.ts
PASS tests/weather.test.ts

Test Suites: 2 passed, 2 total
Tests:       11 passed, 11 total
```

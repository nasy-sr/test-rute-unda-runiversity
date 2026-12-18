# Test Rute UNDA RUNiversity #CampusRoadRace7K 2027

> "Dari Mentaya, UNDA Berkarya, Nusantara Berdaya"

Website pendaftaran peserta untuk kegiatan **Test Rute UNDA RUNiversity #CampusRoadRace7K 2027** yang menggantikan Google Form dengan tampilan responsif (*mobile-first*), penyimpanan data *realtime*, serta dashboard panitia terproteksi.

**Live Demo:** [https://test-rute-unda-runiversity.vercel.app](https://test-rute-unda-runiversity.vercel.app)

## Info Kegiatan

| Keterangan | Detail |
| :--- | :--- |
| **Hari / Tanggal** | Sabtu, 19 Desember 2026 |
| **Mulai Lari** | 05.30 WIB (mohon hadir 15 menit sebelum lari) |
| **Titik Kumpul** | Universitas Darwan Ali Sampit, Jl. Batu Berlian No. 10 (samping RS Murjani) |
| **Lokasi Maps** | [Buka di Google Maps](https://www.google.com/maps/search/?api=1&query=Universitas+Darwan+Ali+Sampit) |

## Tampilan Aplikasi

### Halaman Pendaftaran (`/`)

| Saat Pendaftaran Dibuka | Saat Pendaftaran Ditutup |
| :---: | :---: |
| <img src="docs/landing-open.png" alt="Halaman Pendaftaran Dibuka" width="320" /> | <img src="docs/landing-closed.png" alt="Halaman Pendaftaran Ditutup" width="320" /> |

### Dashboard Admin (`/admin`)

| Halaman Login Admin | Dashboard Admin |
| :---: | :---: |
| ![Halaman Login Admin](docs/login_dasboard_admin.jpeg) | ![Dashboard Admin](docs/dasboard_admin.jpeg) |


## Fitur Utama

### Halaman Pendaftaran (`/`)
- Akses publik tanpa perlu login.
- Informasi jadwal, titik kumpul, dan tautan langsung ke Google Maps.
- Validasi formulir berbahasa Indonesia (Nama, Umur 5 sampai 100 tahun, Jenis Kelamin, Instagram, dan Komunitas opsional).
- Pencegahan submit ganda dengan *loading state* dan pencatatan waktu otomatis menggunakan `serverTimestamp()`.
- Halaman konfirmasi pendaftaran yang siap di-*screenshot* peserta.
- Otomatis menutup formulir apabila pendaftaran ditutup dari dashboard admin.

### Dashboard Admin (`/admin`)
- Autentikasi panitia menggunakan **Email dan Kata Sandi** (Firebase Authentication).
- Ringkasan statistik *realtime*: total pendaftar, laki-laki, perempuan, jumlah komunitas, dan pendaftar hari ini (WIB).
- Tabel data *realtime* dengan fitur pencarian, filter jenis kelamin & komunitas, serta pengurutan (*sorting*).
- Edit data peserta dan hapus data dengan dialog konfirmasi.
- Export data terfilter ke format Excel (`.xlsx`).
- Tombol buka/tutup pendaftaran secara instan.

## Tech Stack

- **Frontend:** React 18, Vite, React Router DOM
- **Styling:** Tailwind CSS, Lucide React
- **Backend & Database:** Firebase Firestore, Firebase Authentication
- **Export Data:** SheetJS (`xlsx`)
- **Deployment:** Vercel

## Struktur Proyek

```text
test-rute-unda-runiversity/
├── docs/
│   ├── landing-open.jpg
│   ├── landing-closed.jpg
│   ├── admin-login.png
│   └── admin-dashboard.jpeg
├── public/
│   └── logos/
│       ├── rm-runners.png
│       ├── unda-runiversity.png
│       ├── unda-university.png
│       └── unda-cup-2027.png
├── src/
│   ├── components/
│   │   ├── CornerSpeedLines.jsx
│   │   ├── EditParticipantModal.jsx
│   │   ├── Footer.jsx
│   │   └── HeaderLogos.jsx
│   ├── config/
│   │   ├── constants.js
│   │   └── firebase.js
│   ├── pages/
│   │   ├── AdminDashboard.jsx
│   │   └── RegistrationPage.jsx
│   ├── utils/
│   │   └── validation.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── firestore.rules
├── index.html
├── LICENSE
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
└── vite.config.js
```

## Keamanan Data

Keamanan diterapkan di sisi server melalui `firestore.rules`, bukan hanya pembatasan antarmuka:
- Publik hanya dapat mengirim (`create`) data pendaftar dengan skema dan tipe data yang valid ketika status pendaftaran sedang dibuka.
- Publik tidak memiliki izin `read`, `list`, `update`, maupun `delete` terhadap data peserta.
- Status buka/tutup pendaftaran (`settings/registration`) dapat dibaca publik, tetapi hanya dapat diubah oleh akun admin yang terdaftar.
- Seluruh operasi baca, ubah, dan hapus data pendaftar hanya diizinkan bagi admin terautentikasi.

## Menjalankan Secara Lokal

1. Clone repository ini:
   ```bash
   git clone [https://github.com/nasy-sr/test-rute-unda-runiversity.git](https://github.com/nasy-sr/test-rute-unda-runiversity.git)
   cd test-rute-unda-runiversity
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Salin `.env.example` menjadi `.env`, lalu isi dengan konfigurasi web app dari Firebase Console:
   ```bash
   cp .env.example .env
   ```
4. Jalankan server lokal:
   ```bash
   npm run dev
   ```
5. Buka `http://localhost:5173` untuk halaman pendaftaran dan `http://localhost:5173/admin` untuk dashboard panitia.

## Konfigurasi Firebase & Deploy

1. Aktifkan **Cloud Firestore** (mode *Production*) dan salin aturan pada `firestore.rules` (isi daftar UID atau email admin asli langsung di Firebase Console) lalu klik **Publish**.
2. Aktifkan **Authentication > Sign-in method > Email/Password**, lalu tambahkan akun admin secara manual pada tab **Users**.
3. Deploy ke **Vercel** dengan menghubungkan repository ini dan menambahkan ke-6 variabel pada `.env.example` di menu **Settings > Environment Variables**.
4. File `vercel.json` sudah dikonfigurasi agar *route* `/admin` tidak mengalami error 404 saat halaman di-*refresh*.

## Kontak

- **Email:** undacup@gmail.com
- **Instagram:** [@undacup_](https://instagram.com/undacup_) | [@unda.university](https://instagram.com/unda.university)

## Lisensi

Proyek ini menggunakan lisensi [MIT](LICENSE).

---

Dikembangkan untuk kegiatan Test Rute UNDA RUNiversity #CampusRoadRace7K 2027 di Universitas Darwan Ali Sampit.

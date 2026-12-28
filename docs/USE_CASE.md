# Use Case Diagram — StepVibe API

Dokumen ini menjelaskan aktor dan fitur (use case) pada sistem backend **StepVibe REST API**.

## Aktor
1. **User (`user`)**: Pengguna aplikasi StepVibe yang dapat mengelola profil, mencatat langkah, mengatur pengingat, mengklaim lencana, dan mengikuti tantangan jalan kaki.
2. **Admin (`admin`)**: Pengelola sistem yang memiliki hak akses penuh untuk mengelola data pengguna (`/api/users`), membuat/mengubah/menghapus lencana (`/api/badges`), dan mengelola tantangan (`/api/challenges`).

## Diagram Use Case (Mermaid)

```mermaid
flowchart LR
    User(["👤 User"])
    Admin(["🛡️ Admin"])

    subgraph StepVibe["StepVibe REST API"]
        direction TB

        subgraph Auth["Autentikasi"]
            UC1["Register & Login (JWT + Refresh Token)"]
            UC2["Refresh Access Token & Cek Akun (/me)"]
        end

        subgraph Profile["Profil Pengguna"]
            UC3["Lihat & Perbarui Profil"]
            UC4["Upload Foto Avatar (Multer)"]
        end

        subgraph StepLogs["Catatan Langkah (CRUDS)"]
            UC5["Tambah, Ubah, Hapus Catatan Langkah"]
            UC6["Cari/Filter Langkah & Lihat Ringkasan Statistik"]
        end

        subgraph Reminders["Pengingat Harian (CRUDS)"]
            UC7["Kelola & Cari Pengingat Harian"]
        end

        subgraph Badges["Lencana Pencapaian (CRUDS)"]
            UC8["Lihat & Cari Daftar Lencana"]
            UC9["Klaim Lencana (Cek Total Langkah)"]
            UC10["Kelola Master Lencana (Create, Update, Delete)"]
        end

        subgraph Challenges["Tantangan Jalan Kaki (CRUDS)"]
            UC11["Lihat & Cari Daftar Challenge"]
            UC12["Gabung Challenge & Update Progress"]
            UC13["Kelola Master Challenge (Create, Update, Delete)"]
        end

        subgraph UserMgmt["Manajemen Pengguna (CRUDS)"]
            UC14["Kelola & Cari Data Pengguna (/api/users)"]
        end
    end

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    User --> UC7
    User --> UC8
    User --> UC9
    User --> UC11
    User --> UC12

    Admin --> UC1
    Admin --> UC2
    Admin --> UC10
    Admin --> UC13
    Admin --> UC14
```

## Pemetaan Use Case ke Endpoint API

| Aktor | Use Case | Endpoint |
| --- | --- | --- |
| Public | Register, Login, Refresh Token | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh` |
| User & Admin | Cek akun login | `GET /api/auth/me` |
| User & Admin | Kelola Profil & Upload Avatar | `GET /api/profile`, `PUT /api/profile`, `POST /api/profile/avatar` |
| User | CRUDS Catatan Langkah & Statistik | `GET/POST /api/step-logs`, `GET /api/step-logs/summary`, `GET/PUT/DELETE /api/step-logs/:id` |
| User | CRUDS Pengingat Harian | `GET/POST /api/reminders`, `GET/PUT/DELETE /api/reminders/:id` |
| User | Lihat, Cari & Klaim Lencana | `GET /api/badges`, `GET /api/badges/:id`, `POST /api/badges/:id/claim` |
| User | Lihat, Cari, Gabung & Update Progress Challenge | `GET /api/challenges`, `GET /api/challenges/:id`, `POST /api/challenges/:id/join`, `PATCH /api/challenges/:id/progress` |
| Admin | CRUDS Master Lencana | `POST /api/badges`, `PUT /api/badges/:id`, `DELETE /api/badges/:id` |
| Admin | CRUDS Master Challenge | `POST /api/challenges`, `PUT /api/challenges/:id`, `DELETE /api/challenges/:id` |
| Admin | CRUDS Manajemen Pengguna | `GET/POST /api/users`, `GET/PUT/DELETE /api/users/:id` |

> **Catatan Pengumpulan:** Untuk mendapatkan link Google Docs sesuai ketentuan, Anda dapat merender diagram di atas ke gambar (misalnya lewat [mermaid.live](https://mermaid.live)) lalu memasukkannya ke Google Docs.

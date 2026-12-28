# Entity Relationship Diagram (ERD) — StepVibe API

Dokumen ini berisi rancangan ERD untuk database PostgreSQL **StepVibe** (7 tabel / entitas yang saling berelasi menggunakan Sequelize ORM).

## Diagram ERD (Mermaid)

```mermaid
erDiagram
    users ||--o{ step_logs : "memiliki (1:N)"
    users ||--o{ daily_reminders : "memiliki (1:N)"
    users ||--o{ achievement_badges : "membuat (1:N)"
    users ||--o{ challenges : "membuat (1:N)"
    users ||--o{ user_badges : "meraih (1:N)"
    achievement_badges ||--o{ user_badges : "diraih_oleh (1:N)"
    users ||--o{ challenge_participants : "mengikuti (1:N)"
    challenges ||--o{ challenge_participants : "diikuti_oleh (1:N)"

    users {
        int id_user PK
        string nama
        string email UK
        string password_hash
        enum role "user | admin"
        float tinggi_badan
        float berat_badan
        int target_langkah
        text avatar_url
        datetime created_at
        datetime updated_at
    }

    step_logs {
        int id_log PK
        int id_user FK
        date tanggal
        int jumlah_langkah
        float jarak_km
        float kalori_terbakar
        text catatan
        datetime created_at
        datetime updated_at
    }

    daily_reminders {
        int id_reminder PK
        int id_user FK
        string judul
        string waktu_pengingat
        string hari_aktif
        boolean is_active
        datetime created_at
        datetime updated_at
    }

    achievement_badges {
        int id_badge PK
        int id_user FK
        string nama_badge
        text deskripsi
        int syarat_langkah
        boolean status_tercapai
        datetime created_at
        datetime updated_at
    }

    user_badges {
        int id_user_badge PK
        int id_user FK
        int id_badge FK
        datetime achieved_at
    }

    challenges {
        int id_challenge PK
        int created_by FK
        string judul
        text deskripsi
        int target_langkah
        date tanggal_mulai
        date tanggal_selesai
        enum status "active | upcoming | completed"
        datetime created_at
        datetime updated_at
    }

    challenge_participants {
        int id_participant PK
        int id_user FK
        int id_challenge FK
        int progress_langkah
        datetime joined_at
    }
```

## Ringkasan Relasi Database

| Relasi | Jenis | Keterangan |
| --- | --- | --- |
| `users` → `step_logs` | One-to-Many (1:N) | Satu pengguna dapat mencatat banyak log langkah harian (`ON DELETE CASCADE`). |
| `users` → `daily_reminders` | One-to-Many (1:N) | Satu pengguna dapat memiliki banyak pengingat harian (`ON DELETE CASCADE`). |
| `users` ↔ `achievement_badges` | Many-to-Many (M:N) | Melalui tabel pivot `user_badges` (lencana yang diklaim oleh pengguna). |
| `users` ↔ `challenges` | Many-to-Many (M:N) | Melalui tabel pivot `challenge_participants` (keikutsertaan & progress challenge pengguna). |
| `users` → `achievement_badges` & `challenges` | One-to-Many (1:N) | Admin pembuat lencana/challenge (`ON DELETE SET NULL`). |

> **Catatan Pengumpulan:** Untuk mendapatkan link Google Docs sesuai ketentuan, Anda dapat menyalin diagram di atas (atau merender Mermaid ke gambar via [mermaid.live](https://mermaid.live)) lalu memasukkannya ke dokumen Google Docs.

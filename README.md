<p align="left">
  <img src="public/brand/bacaaa-horizontal.png" alt="bacaaa" height="52" />
</p>

# bacaaa — Dynamic Assessment Engine Platform

Platform asesmen dinamis **bacaaa** berbasis **Next.js App Router (Vercel-first)** yang dirancang sejak hari pertama untuk menampung berbagai domain ujian yang bertolak belakang—**Tes CPNS/CAT**, **Tes Psikologi (DISC, MBTI, Kraepelin)**, hingga **Tes Anak/Edukasi (Calistung & Minat Bakat)**—di atas satu *core engine* dengan fondasi **Multi-Tenant (B2C + B2B)**.

> **Postman Collection Siap Import:** Import [dynamic-assessment-engine.postman_collection.json](docs/postman/dynamic-assessment-engine.postman_collection.json) dan environment [local.postman_environment.json](docs/postman/local.postman_environment.json) langsung ke **Postman**, **Insomnia**, **Bruno**, atau **Hoppscotch** untuk mencoba seluruh endpoint.

---

## Daftar Isi

1. [Karakteristik Domain & Kapabilitas Engine](#1-karakteristik-domain--kapabilitas-engine)
2. [Arsitektur & Tech Stack](#2-arsitektur--tech-stack)
3. [Struktur Route & Direktori](#3-struktur-route--direktori)
4. [Setup & Pengembangan Lokal](#4-setup--pengembangan-lokal)
5. [Dokumentasi API (Postman-Style Reference)](#5-dokumentasi-api-postman-style-reference)
   - [Konvensi Umum, Auth & Error Codes](#konvensi-umum-auth--error-codes)
   - [1. Auth & Organization (Multi-Tenant)](#folder-1-auth--organization-multi-tenant)
   - [2. Public Catalog & Assessments](#folder-2-public-catalog--assessments)
   - [3. Exam Lifecycle & Offline-Resilient Sync](#folder-3-exam-lifecycle--offline-resilient-sync)
   - [4. Results, Leaderboard & Private PDF](#folder-4-results-leaderboard--private-pdf)
   - [5. Payments, Entitlements & B2B Redeem](#folder-5-payments-entitlements--b2b-redeem)
   - [6. Studio CMS & B2B Admin](#folder-6-studio-cms--b2b-admin)
   - [7. System & Background Jobs](#folder-7-system--background-jobs)
6. [Evolusi Skala (Fase 1 → Fase 2)](#6-evolusi-skala-fase-1--fase-2)

---

## 1. Karakteristik Domain & Kapabilitas Engine

Platform memisahkan **Core Engine** dari **Template Produk** melalui kombinasi `ui_theme`, `behavior_config` (JSONB), `interaction_type`, dan *Pluggable Scoring Strategy*:

| Domain Tes | `scoring_strategy` | `ui_theme` | Interaksi Soal | Karakteristik Utama |
| :--- | :--- | :--- | :--- | :--- |
| **CPNS / CAT (SKD)** | `weighted_category` | `formal` | `single_choice`, `weighted_choice` (TKP 1–5) | Timer ketat server-side, *passing grade* per sub-tes (TWK/TIU/TKP), anti-cheat, ranking nasional, pembahasan soal. |
| **Psikologi (DISC / MBTI)** | `dimension_matrix` | `minimal` | `forced_choice` (MOST/LEAST), `likert_scale` | Tanpa benar/salah, pemetaan dimensi kepribadian, grafik radar/bar, laporan PDF naratif. |
| **Ketelitian (Kraepelin)** | `speed_accuracy` | `minimal` | `speed_grid` | Input angka berulang sangat cepat, pengukuran kecepatan, akurasi, dan kurva stabilitas/ketahanan. |
| **Tes Anak / Edukasi** | `rubric_developmental` | `playful` | `audio_visual_choice`, `drag_drop`, `image_match` | Ramah tablet, gambar & audio dari R2, *instant positive feedback*, tanpa tekanan timer, rekomendasi stimulasi orang tua. |

### Fondasi Monetisasi & Multi-Tenant
- **B2C Freemium:** Peserta mengerjakan tes gratis, lalu membuka pembahasan lengkap atau laporan PDF psikologi berbayar via **QRIS / Virtual Account** (*entitlement-based*).
- **B2B Multi-Tenant:** Bimbel, sekolah, dan HRD memiliki `organization_id` terisolasi, *custom branding* (logo, warna aksen, slug), dan sistem **kuota kredit (*credit ledger*)** dengan distribusi kode redeem peserta.

---

## 2. Arsitektur & Tech Stack

| Layer | Teknologi Utama | Alternatif | Fungsi |
| :--- | :--- | :--- | :--- |
| **Fullstack Framework** | Next.js (App Router) + TypeScript | SvelteKit | SSR/ISR untuk katalog SEO, Route Handlers, dan Exam Runner interaktif di Vercel. |
| **UI, Form & Validation** | Tailwind CSS + shadcn/ui + React Hook Form + Zod | Mantine UI | Multi-tema (`formal` / `minimal` / `playful`) & validasi ketat skema soal JSONB. |
| **Client Exam State** | Zustand + IndexedDB (`idb-keyval`) | — | Auto-save lokal *zero-lag* + antrean sinkronisasi offline (*offline-resilient*). |
| **Database Utama** | PostgreSQL (Neon / Supabase) + Drizzle ORM | Prisma | Data transaksional ACID (`payments`, `entitlements`, `credit_ledger`) + `JSONB` untuk bank soal & hasil. |
| **Cache & Session Timer** | Upstash Redis | — | *Server-side timer authority*, submission lock, rate limiting, dan *live leaderboard* (`ZSET`). |
| **Media & Private PDF** | Cloudflare R2 | Vercel Blob / Supabase Storage | *Zero egress fee* untuk aset gambar/audio soal dan penyimpanan laporan PDF privat via *presigned URL*. |
| **Background Jobs & PDF** | Inngest + `@react-pdf/renderer` | Trigger.dev / BullMQ (Fase 2) | Menghindari timeout Vercel saat scoring berat, update ranking, dan render laporan PDF. |
| **Auth & Multi-Tenant** | Better Auth (Organization Plugin) | Clerk | Autentikasi & RBAC multi-tenant (`owner`, `author`, `psychologist`, `proctor`, `participant`). |
| **Payment Gateway** | Xendit *(deferred pada MVP awal)* | Midtrans | Pembayaran QRIS, Virtual Account, dan e-wallet Indonesia berbasis *signed webhook* (`X-CALLBACK-TOKEN`). |

---

## 3. Struktur Route & Direktori

```text
src/
├── app/
│   ├── (marketing)/              # Publik & SEO: /, /katalog, /tes/[slug], /b2b
│   ├── (auth)/                   # /login, /register
│   ├── (app)/                    # Dashboard peserta: /dashboard, /results/[attemptId], /leaderboard/[slug], /redeem
│   ├── exam/[attemptId]/         # Mode layar penuh bebas distraksi + multi-theme shell
│   ├── (studio)/studio/          # CMS pembuat tes, editor soal JSONB, cohort B2B, billing, branding
│   └── api/                      # REST Route Handlers (Auth, Attempts, Results, Payments, Studio, Media, Inngest)
├── engine/                       # Pure TypeScript Domain Engine (zero next/* imports, siap ekstrak ke Fase 2)
│   ├── schemas/                  # Kontrak Zod: behavior, question payload/key, answer response, result
│   ├── scoring/                  # Strategy Registry: weighted_category, dimension_matrix, speed_accuracy, rubric_developmental
│   └── renderers/                # Question Renderer Registry per interaction_type
├── features/                     # Modul fitur: exam-runner, reporting (charts & PDF), billing, studio
├── db/                           # Drizzle schema (relational + JSONB), migrations, & seeders
└── lib/                          # Clients: auth, redis, r2, payment, inngest
```

---

## 4. Setup & Pengembangan Lokal

### Prasyarat
- **Node.js** >= 20.x
- **pnpm** >= 9.x (atau `npm` >= 10.x)
- Akun/instance **PostgreSQL** (Neon/Supabase/lokal), **Upstash Redis**, **Cloudflare R2**, **Inngest**, dan **Midtrans/Xendit Sandbox**

### Variabel Lingkungan (`.env.local`)

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database (PostgreSQL Pooled)
DATABASE_URL=postgresql://user:password@ep-example.ap-southeast-1.aws.neon.tech/assessment?sslmode=require

# Auth (Better Auth)
BETTER_AUTH_SECRET=replace-with-32-char-random-secret
BETTER_AUTH_URL=http://localhost:3000

# Upstash Redis (Server-side Timer, Rate Limit, Leaderboard)
UPSTASH_REDIS_REST_URL=https://example.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-upstash-token

# Cloudflare R2 (Media Soal & Private PDF)
R2_ACCOUNT_ID=your-r2-account-id
R2_ACCESS_KEY_ID=your-r2-access-key
R2_SECRET_ACCESS_KEY=your-r2-secret-key
R2_BUCKET_PUBLIC=assessment-media-public
R2_BUCKET_PRIVATE=assessment-reports-private
R2_PUBLIC_CDN_URL=https://cdn.domainanda.com

# Background Jobs (Inngest)
INNGEST_EVENT_KEY=your-inngest-event-key
INNGEST_SIGNING_KEY=your-inngest-signing-key

# Payment Gateway (Xendit - opsional / deferred pada MVP awal)
XENDIT_SECRET_KEY=
XENDIT_WEBHOOK_TOKEN=
```

### Perintah Pengembangan (Target Scripts)

```bash
# 1. Install dependencies
pnpm install

# 2. Push / jalankan migrasi database Drizzle
pnpm db:migrate

# 3. Seed data awal (Tryout CPNS SKD, Psikologi DISC, Tes Anak Calistung)
pnpm db:seed

# 4. Jalankan Next.js dev server + Inngest dev server
pnpm dev
npx inngest-cli@latest dev

# 5. Jalankan unit test scoring engine & typecheck
pnpm typecheck
pnpm test
```

---

## 5. Dokumentasi API (Postman-Style Reference)

> Seluruh koleksi endpoint di bawah ini tersedia dalam format **Postman Collection v2.1**:
> - Collection: [`docs/postman/dynamic-assessment-engine.postman_collection.json`](docs/postman/dynamic-assessment-engine.postman_collection.json)
> - Environment: [`docs/postman/local.postman_environment.json`](docs/postman/local.postman_environment.json)

### Konvensi Umum, Auth & Error Codes

| Item | Nilai / Format |
| :--- | :--- |
| **Base URL (Local)** | `http://localhost:3000/api` |
| **Base URL (Production)** | `https://app.domainanda.com/api` |
| **Content-Type** | `application/json` |
| **Autentikasi** | Session Cookie (`better-auth.session_token`) atau Header `Authorization: Bearer <token>` |
| **Context Tenant B2B** | Header `X-Organization-Id: <org_uuid>` (wajib pada endpoint `/studio/*` dan operasi B2B) |
| **Idempotency** | Header `Idempotency-Key: <uuid-v4>` (direkomendasikan pada `POST /attempts/start`, `submit`, dan `payments/checkout`) |
| **Rate Limit Headers** | `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` |

#### Format Respons Standar

**Sukses (`200 OK` / `201 Created`):**
```json
{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "req_01JFK7Z8N9W2X4M5",
    "serverNow": "2026-12-17T04:10:00.000Z"
  }
}
```

**Error (`4xx` / `5xx`):**
```json
{
  "success": false,
  "error": {
    "code": "ATTEMPT_EXPIRED",
    "message": "Waktu ujian telah berakhir (melewati toleransi 15 detik).",
    "details": []
  },
  "meta": {
    "requestId": "req_01JFK7Z8N9W2X4M6"
  }
}
```

#### Daftar Kode Error Utama

| HTTP Status | Error Code | Penjelasan |
| :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR` | Payload tidak memenuhi skema Zod (`details` memuat path & pesan field). |
| `401` | `UNAUTHORIZED` | Sesi login tidak valid atau kedaluwarsa. |
| `403` | `FORBIDDEN` | Role pengguna tidak berhak atau lintas `organization_id` (isolasi tenant). |
| `403` | `ENTITLEMENT_REQUIRED` | Konten (pembahasan CPNS / PDF Psikologi) masih terkunci paywall. |
| `402` | `INSUFFICIENT_CREDITS` | Kuota kredit B2B organisasi tidak mencukupi. |
| `404` | `NOT_FOUND` | Resource (`assessment`, `attempt`, `token`) tidak ditemukan. |
| `409` | `ATTEMPT_ALREADY_SUBMITTED` | Sesi ujian sudah disubmit sebelumnya. |
| `409` | `INVALID_WEBHOOK_SIGNATURE` | Signature webhook payment gateway tidak cocok. |
| `410` | `ATTEMPT_EXPIRED` | Jawaban/submit ditolak karena melewati `expiresAt + 15 detik`. |
| `429` | `RATE_LIMITED` | Melebihi batas permintaan pada Upstash Ratelimit. |

---

### Folder 1: Auth & Organization (Multi-Tenant)

#### 1.1 Register Pengguna
`POST /api/auth/sign-up/email` — **Public**

```bash
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "password": "PasswordKuat123!"
  }'
```

**Response `201 Created`:**
```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": "usr_01JFK001",
    "name": "Budi Santoso",
    "email": "budi@example.com",
    "emailVerified": false,
    "createdAt": "2026-12-17T04:00:00.000Z"
  }
}
```

---

#### 1.2 Login Pengguna
`POST /api/auth/sign-in/email` — **Public**

```json
{
  "email": "budi@example.com",
  "password": "PasswordKuat123!"
}
```

**Response `200 OK`:** Mengembalikan `token`, `user`, dan mengatur `Set-Cookie: better-auth.session_token=...`.

---

#### 1.3 Ambil Sesi Aktif & Daftar Organisasi
`GET /api/auth/get-session` — **Auth Required**

**Response `200 OK`:**
```json
{
  "session": {
    "id": "ses_01JFK009",
    "activeOrganizationId": "org_bimbel_nusantara",
    "expiresAt": "2026-12-24T04:00:00.000Z"
  },
  "user": {
    "id": "usr_01JFK001",
    "name": "Budi Santoso",
    "email": "budi@example.com"
  }
}
```

---

#### 1.4 Buat Organisasi / Tenant B2B Baru
`POST /api/auth/organization/create` — **Auth Required**

```json
{
  "name": "Bimbel Nusantara CPNS",
  "slug": "bimbel-nusantara",
  "metadata": {
    "branding": {
      "logoUrl": "https://cdn.domainanda.com/org/bimbel-nusantara.webp",
      "primaryColor": "#0F4C81"
    }
  }
}
```

**Response `201 Created`:**
```json
{
  "id": "org_bimbel_nusantara",
  "name": "Bimbel Nusantara CPNS",
  "slug": "bimbel-nusantara",
  "creditBalance": 0,
  "role": "owner"
}
```

---

### Folder 2: Public Catalog & Assessments

#### 2.1 Daftar Katalog Tes Publik
`GET /api/assessments` — **Public**

**Query Parameters:**
| Parameter | Tipe | Contoh | Deskripsi |
| :--- | :--- | :--- | :--- |
| `category` | `string` | `cpns` \| `psychology` \| `kids` | Filter berdasarkan kategori domain |
| `search` | `string` | `SKD` | Pencarian judul/deskripsi |
| `page` | `number` | `1` | Halaman paginasi (default `1`) |
| `limit` | `number` | `12` | Jumlah item per halaman (maks `50`) |

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "asm_cpns_skd_2026",
        "slug": "tryout-cpns-skd-nasional-batch-1",
        "title": "Tryout CPNS SKD Nasional Batch 1",
        "category": "cpns",
        "uiTheme": "formal",
        "scoringStrategy": "weighted_category",
        "durationSeconds": 6000,
        "questionCount": 110,
        "priceIdr": 0,
        "reportPriceIdr": 25000,
        "organization": {
          "slug": "platform",
          "name": "Platform Asesmen"
        }
      },
      {
        "id": "asm_disc_v1",
        "slug": "tes-kepribadian-disc-profesional",
        "title": "Tes Kepribadian DISC Profesional",
        "category": "psychology",
        "uiTheme": "minimal",
        "scoringStrategy": "dimension_matrix",
        "durationSeconds": 900,
        "questionCount": 24,
        "priceIdr": 0,
        "reportPriceIdr": 49000,
        "organization": {
          "slug": "platform",
          "name": "Platform Asesmen"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 2
    }
  }
}
```

---

#### 2.2 Detail Tes Berdasarkan Slug
`GET /api/assessments/:slug` — **Public**

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "id": "asm_cpns_skd_2026",
    "slug": "tryout-cpns-skd-nasional-batch-1",
    "title": "Tryout CPNS SKD Nasional Batch 1",
    "description": "Simulasi CAT standar BKN terdiri dari TWK, TIU, dan TKP dengan penilaian passing grade resmi.",
    "category": "cpns",
    "uiTheme": "formal",
    "scoringStrategy": "weighted_category",
    "durationSeconds": 6000,
    "behaviorConfig": {
      "strictTimer": true,
      "allowBackNavigation": true,
      "allowFlagUncertain": true,
      "showInstantFeedback": false,
      "requireFullscreen": true,
      "maxTabSwitches": 3,
      "autoSubmitOnExpire": true
    },
    "sections": [
      { "id": "sec_twk", "code": "TWK", "title": "Tes Wawasan Kebangsaan", "questionCount": 30, "passingThreshold": 65 },
      { "id": "sec_tiu", "code": "TIU", "title": "Tes Intelegensia Umum", "questionCount": 35, "passingThreshold": 80 },
      { "id": "sec_tkp", "code": "TKP", "title": "Tes Karakteristik Pribadi", "questionCount": 45, "passingThreshold": 166 }
    ],
    "priceIdr": 0,
    "reportPriceIdr": 25000
  }
}
```

---

### Folder 3: Exam Lifecycle & Offline-Resilient Sync

> **Jaminan Keamanan:** Seluruh endpoint di folder ini **tidak pernah** menyertakan `answer_key`, bobot skor opsi, atau `explanation_md` selama sesi ujian aktif.

#### 3.1 Mulai Sesi Ujian (Server-Side Timer Authority)
`POST /api/attempts/start` — **Auth Required** | Header opsional: `Idempotency-Key`

Mencatat `started_at` dan `expires_at` di PostgreSQL sekaligus menyimpannya ke Upstash Redis (`exam:session:{attemptId}`). Jika peserta masih memiliki attempt `in_progress` yang belum kedaluwarsa untuk tes yang sama, API mengembalikan attempt tersebut (*resume-safe*).

**Request Body:**
```json
{
  "assessmentId": "asm_cpns_skd_2026",
  "accessTokenCode": null
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "attemptId": "att_01JFK99100",
    "assessmentId": "asm_cpns_skd_2026",
    "status": "in_progress",
    "uiTheme": "formal",
    "behaviorConfig": {
      "strictTimer": true,
      "allowBackNavigation": true,
      "allowFlagUncertain": true,
      "showInstantFeedback": false,
      "requireFullscreen": true,
      "maxTabSwitches": 3,
      "autoSubmitOnExpire": true
    },
    "startedAt": "2026-12-17T04:10:00.000Z",
    "expiresAt": "2026-12-17T05:50:00.000Z",
    "graceSeconds": 15,
    "sections": [
      { "id": "sec_twk", "code": "TWK", "title": "Tes Wawasan Kebangsaan", "orderIndex": 1 }
    ],
    "questions": [
      {
        "id": "q_twk_001",
        "sectionId": "sec_twk",
        "orderIndex": 1,
        "interactionType": "single_choice",
        "payload": {
          "prompt": "Pasal dalam UUD 1945 yang menegaskan bahwa negara Indonesia adalah negara hukum adalah...",
          "media": { "imageUrl": null, "audioUrl": null },
          "options": [
            { "id": "a", "text": "Pasal 1 ayat (1)" },
            { "id": "b", "text": "Pasal 1 ayat (2)" },
            { "id": "c", "text": "Pasal 1 ayat (3)" },
            { "id": "d", "text": "Pasal 2 ayat (1)" },
            { "id": "e", "text": "Pasal 3 ayat (1)" }
          ]
        }
      }
    ]
  },
  "meta": {
    "requestId": "req_01JFK99101",
    "serverNow": "2026-12-17T04:10:00.120Z"
  }
}
```

---

#### 3.2 Ambil State Ujian Aktif (Resume & Clock Sync)
`GET /api/attempts/:attemptId/state` — **Auth Required (Owner Attempt)**

Digunakan saat halaman di-refresh atau dibuka ulang untuk menyinkronkan waktu server (`serverNow`) dan memulihkan jawaban yang sudah tersimpan di server.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "attemptId": "att_01JFK99100",
    "status": "in_progress",
    "startedAt": "2026-12-17T04:10:00.000Z",
    "expiresAt": "2026-12-17T05:50:00.000Z",
    "remainingSeconds": 5612,
    "savedAnswers": {
      "q_twk_001": {
        "response": { "type": "single_choice", "optionId": "c" },
        "isFlagged": false,
        "timeSpentMs": 18400,
        "updatedAt": "2026-12-17T04:16:28.000Z"
      }
    },
    "telemetry": {
      "tabSwitchCount": 1,
      "fullscreenExitCount": 0
    }
  },
  "meta": {
    "requestId": "req_01JFK99200",
    "serverNow": "2026-12-17T04:16:28.500Z"
  }
}
```

---

#### 3.3 Batch Auto-Save Jawaban (Offline-Resilient Upsert)
`PATCH /api/attempts/:attemptId/answers` — **Auth Required (Owner Attempt)**

Dipanggil secara *debounced* (tiap 5–8 detik), saat pindah sub-tes, saat perangkat kembali online, atau via `navigator.sendBeacon`. Bersifat **idempotent** berdasarkan composite key `(attempt_id, question_id)`.

**Request Body — Contoh 1 (CPNS `single_choice` & `weighted_choice`):**
```json
{
  "clientSyncedAt": "2026-12-17T04:16:28.000Z",
  "answers": [
    {
      "questionId": "q_twk_001",
      "response": { "type": "single_choice", "optionId": "c" },
      "isFlagged": false,
      "timeSpentMs": 18400
    },
    {
      "questionId": "q_tkp_045",
      "response": { "type": "weighted_choice", "optionId": "a" },
      "isFlagged": true,
      "timeSpentMs": 31200
    }
  ]
}
```

**Request Body — Contoh 2 (Psikologi DISC `forced_choice`):**
```json
{
  "clientSyncedAt": "2026-12-17T04:20:05.000Z",
  "answers": [
    {
      "questionId": "q_disc_001",
      "response": {
        "type": "forced_choice",
        "mostOptionId": "a",
        "leastOptionId": "d"
      },
      "isFlagged": false,
      "timeSpentMs": 9500
    }
  ]
}
```

**Request Body — Contoh 3 (Kraepelin `speed_grid` & Tes Anak `drag_drop`):**
```json
{
  "clientSyncedAt": "2026-12-17T04:25:10.000Z",
  "answers": [
    {
      "questionId": "q_kraepelin_col_01",
      "response": {
        "type": "speed_grid",
        "columnIndex": 1,
        "entries": [7, 3, 9, 0, 5, 8, 2],
        "durationMs": 15000
      },
      "isFlagged": false,
      "timeSpentMs": 15000
    },
    {
      "questionId": "q_kids_calistung_03",
      "response": {
        "type": "drag_drop",
        "pairs": [
          { "itemId": "img_apel", "targetId": "slot_huruf_a" },
          { "itemId": "img_bola", "targetId": "slot_huruf_b" }
        ]
      },
      "isFlagged": false,
      "timeSpentMs": 22100
    }
  ]
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "syncedCount": 2,
    "remainingSeconds": 5610
  },
  "meta": {
    "requestId": "req_01JFK99310",
    "serverNow": "2026-12-17T04:16:30.000Z"
  }
}
```

**Response `410 Gone` (jika melewati `expiresAt + 15s`):**
```json
{
  "success": false,
  "error": {
    "code": "ATTEMPT_EXPIRED",
    "message": "Sesi ujian telah melewati batas waktu server dan tidak lagi menerima perubahan jawaban."
  }
}
```

---

#### 3.4 Catat Telemetri Anti-Cheat
`POST /api/attempts/:attemptId/telemetry` — **Auth Required (Owner Attempt)**

Hanya dipanggil jika `behaviorConfig.maxTabSwitches !== null` atau `requireFullscreen === true`.

**Request Body:**
```json
{
  "event": "tab_switch",
  "occurredAt": "2026-12-17T04:22:11.000Z",
  "metadata": {
    "visibilityState": "hidden"
  }
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "tabSwitchCount": 2,
    "maxTabSwitches": 3,
    "warningTriggered": true,
    "autoFlagged": false
  }
}
```

---

#### 3.5 Finalisasi & Submit Ujian
`POST /api/attempts/:attemptId/submit` — **Auth Required (Owner Attempt)** | Header: `Idempotency-Key`

Mengunci sesi ujian secara atomik di Redis, menyimpan jawaban terakhir (opsional), lalu memicu **Inngest event `attempt/submitted`** untuk menghitung skor lengkap, memperbarui leaderboard Redis, dan menghasilkan laporan PDF di R2. Untuk CPNS, skor inti dapat langsung dikembalikan (*fast-path*).

**Request Body:**
```json
{
  "submissionReason": "manual",
  "finalAnswers": [
    {
      "questionId": "q_tkp_110",
      "response": { "type": "weighted_choice", "optionId": "e" },
      "isFlagged": false,
      "timeSpentMs": 14000
    }
  ]
}
```
> `submissionReason`: `"manual"` | `"timer_expired"` | `"anti_cheat_limit"`

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "attemptId": "att_01JFK99100",
    "status": "scoring",
    "submittedAt": "2026-12-17T05:42:18.000Z",
    "resultUrl": "/results/att_01JFK99100",
    "pdfStatus": "generating"
  }
}
```

---

### Folder 4: Results, Leaderboard & Private PDF

#### 4.1 Ambil Laporan Hasil Ujian
`GET /api/results/:attemptId` — **Auth Required (Owner Attempt atau Admin Org B2B)**

Menyesuaikan struktur `breakdown` dan `narrativeProfile` berdasarkan `scoringStrategy`. Pembahasan soal hanya disertakan jika `entitlements.hasFullReport === true`.

**Response `200 OK` — Contoh CPNS (`weighted_category`):**
```json
{
  "success": true,
  "data": {
    "attemptId": "att_01JFK99100",
    "assessment": {
      "slug": "tryout-cpns-skd-nasional-batch-1",
      "title": "Tryout CPNS SKD Nasional Batch 1",
      "category": "cpns",
      "scoringStrategy": "weighted_category"
    },
    "status": "completed",
    "totalScore": 421,
    "passed": true,
    "rank": {
      "nationalRank": 124,
      "totalParticipants": 8450,
      "percentile": 98.5
    },
    "breakdown": {
      "sections": [
        { "code": "TWK", "score": 105, "maxScore": 150, "passingThreshold": 65, "passed": true, "correct": 21, "wrong": 8, "unanswered": 1 },
        { "code": "TIU", "score": 130, "maxScore": 175, "passingThreshold": 80, "passed": true, "correct": 26, "wrong": 7, "unanswered": 2 },
        { "code": "TKP", "score": 186, "maxScore": 225, "passingThreshold": 166, "passed": true }
      ]
    },
    "entitlement": {
      "hasFullReport": false,
      "unlockPriceIdr": 25000
    },
    "explanations": null,
    "pdfReady": true
  }
}
```

**Response `200 OK` — Contoh Psikologi DISC (`dimension_matrix`):**
```json
{
  "success": true,
  "data": {
    "attemptId": "att_01JFK99555",
    "assessment": {
      "slug": "tes-kepribadian-disc-profesional",
      "title": "Tes Kepribadian DISC Profesional",
      "category": "psychology",
      "scoringStrategy": "dimension_matrix"
    },
    "status": "completed",
    "totalScore": null,
    "passed": null,
    "breakdown": {
      "dimensions": {
        "D": { "raw": 14, "normalized": 82 },
        "I": { "raw": 11, "normalized": 74 },
        "S": { "raw": -4, "normalized": 35 },
        "C": { "raw": -2, "normalized": 42 }
      },
      "primaryProfile": "DI",
      "profileLabel": "Inspirational Driver"
    },
    "narrativeProfile": {
      "teaser": "Anda cenderung proaktif, berorientasi hasil, sekaligus persuasif saat berkolaborasi dalam tim.",
      "fullNarrative": null
    },
    "entitlement": {
      "hasFullReport": false,
      "unlockPriceIdr": 49000
    },
    "pdfReady": true
  }
}
```

---

#### 4.2 Unduh Laporan PDF Privat (Cloudflare R2 Signed URL)
`GET /api/results/:attemptId/pdf` — **Auth Required + Entitlement Required**

Memverifikasi kepemilikan attempt & status `entitlement` (atau role admin organisasi B2B) sebelum menerbitkan URL sementara dari bucket privat R2.

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "downloadUrl": "https://assessment-reports-private.r2.cloudflarestorage.com/reports/att_01JFK99555.pdf?X-Amz-Signature=...",
    "expiresInSeconds": 300,
    "fileName": "laporan-disc-budi-santoso.pdf"
  }
}
```

**Response `403 Forbidden` (belum membeli unlock):**
```json
{
  "success": false,
  "error": {
    "code": "ENTITLEMENT_REQUIRED",
    "message": "Buka laporan lengkap terlebih dahulu untuk mengunduh PDF."
  }
}
```

---

#### 4.3 Live Leaderboard (Upstash Redis ZSET)
`GET /api/leaderboards/:assessmentSlug` — **Public (Nasional) atau Org-Scoped (`?scope=organization`)**

**Query Parameters:** `scope` (`national` | `organization`), `limit` (default `50`, maks `100`).

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "assessmentSlug": "tryout-cpns-skd-nasional-batch-1",
    "scope": "national",
    "totalParticipants": 8450,
    "entries": [
      { "rank": 1, "displayName": "A. Pratama", "totalScore": 485, "passed": true, "durationSeconds": 4910 },
      { "rank": 2, "displayName": "S. Rahmawati", "totalScore": 479, "passed": true, "durationSeconds": 5120 }
    ],
    "myRank": {
      "rank": 124,
      "totalScore": 421,
      "passed": true
    }
  }
}
```

---

### Folder 5: Payments, Entitlements & B2B Redeem

#### 5.1 Buat Transaksi Pembayaran (B2C Unlock atau Top-Up Kredit B2B)
`POST /api/payments/checkout` — **Auth Required** | Header: `Idempotency-Key`

**Request Body — B2C Unlock Laporan/Pembahasan:**
```json
{
  "type": "b2c_report_unlock",
  "resourceId": "att_01JFK99555",
  "paymentMethod": "qris"
}
```

**Request Body — B2B Top-Up Kuota Kredit Peserta:**
```json
{
  "type": "b2b_credit_topup",
  "organizationId": "org_bimbel_nusantara",
  "creditPackageCode": "B2B_500_SEATS",
  "paymentMethod": "va_bca"
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "paymentId": "pay_01JFK88001",
    "gateway": "midtrans",
    "gatewayOrderId": "ORD-20261217-88001",
    "amountIdr": 49000,
    "status": "pending",
    "snapToken": "66e4fa55-fdac-4ef9-91b5-733b97d1b862",
    "redirectUrl": "https://app.sandbox.midtrans.com/snap/v2/vtweb/66e4fa55-fdac-4ef9-91b5-733b97d1b862",
    "expiresAt": "2026-12-17T05:10:00.000Z"
  }
}
```

---

#### 5.2 Webhook Payment Gateway (Midtrans / Xendit)
`POST /api/payments/webhook` — **Public (Signed Payload Verification)**

Memverifikasi `SHA-512(order_id + status_code + gross_amount + server_key)` secara *timing-safe* dan bersifat *idempotent*. Saat status `settlement` / `capture`:
- Untuk `b2c_report_unlock` → otomatis membuat baris di `entitlements`.
- Untuk `b2b_credit_topup` → otomatis menambah `organizations.credit_balance` & mencatat `credit_ledger` dalam satu transaksi ACID.

**Request Body (Contoh Midtrans Notification):**
```json
{
  "transaction_status": "settlement",
  "order_id": "ORD-20261217-88001",
  "status_code": "200",
  "gross_amount": "49000.00",
  "payment_type": "qris",
  "signature_key": "a9b1c2d3e4f5..."
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "received": true,
    "paymentStatus": "paid",
    "entitlementGranted": true
  }
}
```

---

#### 5.3 Redeem Kode Akses B2B (Peserta Bimbel / Sekolah / HRD)
`POST /api/redeem` — **Auth Required**

Menukarkan kode akses cohort B2B dengan hak mengikuti ujian (dan memotong kuota kredit organisasi secara atomik jika menggunakan model *pay-per-redeem*).

**Request Body:**
```json
{
  "code": "BIMBEL-CPNS-2026-X9K2"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "entitlementId": "ent_01JFK77010",
    "organization": {
      "id": "org_bimbel_nusantara",
      "name": "Bimbel Nusantara CPNS",
      "branding": {
        "logoUrl": "https://cdn.domainanda.com/org/bimbel-nusantara.webp",
        "primaryColor": "#0F4C81"
      }
    },
    "assessment": {
      "id": "asm_cpns_skd_2026",
      "slug": "tryout-cpns-skd-nasional-batch-1",
      "title": "Tryout CPNS SKD Nasional Batch 1"
    }
  }
}
```

---

### Folder 6: Studio CMS & B2B Admin

> Seluruh endpoint `/api/studio/*` wajib menyertakan header `X-Organization-Id: {{orgId}}` dan hanya dapat diakses oleh anggota organisasi dengan role yang sesuai (`owner`, `author`, `psychologist`).

#### 6.1 Buat Assessment Baru
`POST /api/studio/assessments` — **Role: `owner` | `author` | `psychologist`**

**Request Body (Contoh Template Tes Anak / Calistung):**
```json
{
  "slug": "tes-kesiapan-calistung-usia-5-6",
  "title": "Asesmen Kesiapan Calistung Usia 5–6 Tahun",
  "category": "kids",
  "uiTheme": "playful",
  "scoringStrategy": "rubric_developmental",
  "durationSeconds": 1800,
  "priceIdr": 0,
  "reportPriceIdr": 35000,
  "behaviorConfig": {
    "strictTimer": false,
    "allowBackNavigation": false,
    "allowFlagUncertain": false,
    "showInstantFeedback": true,
    "randomizeQuestions": false,
    "randomizeOptions": false,
    "requireFullscreen": false,
    "maxTabSwitches": null,
    "autoSubmitOnExpire": false
  },
  "scoringConfig": {
    "domains": ["literasi_awal", "numerasi_awal", "motorik_visual"],
    "bands": [
      { "label": "Perlu Stimulasi Tambahan", "minRatio": 0, "maxRatio": 0.49 },
      { "label": "Mulai Berkembang", "minRatio": 0.5, "maxRatio": 0.79 },
      { "label": "Berkembang Sesuai Harapan", "minRatio": 0.8, "maxRatio": 1.0 }
    ]
  }
}
```

**Response `201 Created`:** Mengembalikan objek assessment lengkap dengan `status: "draft"`.

---

#### 6.2 Update / Publish Assessment
`PATCH /api/studio/assessments/:assessmentId` — **Role: `owner` | `author` | `psychologist`**

```json
{
  "status": "published",
  "isPublic": true,
  "reportPriceIdr": 39000
}
```

---

#### 6.3 Bulk Import Soal (JSONB Tervalidasi Zod)
`POST /api/studio/assessments/:assessmentId/questions/import` — **Role: `owner` | `author` | `psychologist`**

Mendukung seluruh tipe interaksi soal dalam satu skema tervalidasi. Jika satu soal gagal validasi Zod, seluruh transaksi import dibatalkan (*atomic rollback*) dan mengembalikan daftar index error.

**Request Body (Contoh DISC `forced_choice` + Tes Anak `audio_visual_choice`):**
```json
{
  "replaceExisting": false,
  "questions": [
    {
      "sectionCode": "DISC_MAIN",
      "orderIndex": 1,
      "interactionType": "forced_choice",
      "payload": {
        "prompt": "Pilih pernyataan yang PALING dan PALING TIDAK menggambarkan diri Anda:",
        "media": { "imageUrl": null, "audioUrl": null },
        "options": [
          { "id": "a", "text": "Cepat mengambil keputusan" },
          { "id": "b", "text": "Mudah bergaul dengan orang baru" },
          { "id": "c", "text": "Sabar dan konsisten menjaga rutinitas" },
          { "id": "d", "text": "Teliti memeriksa setiap detail aturan" }
        ]
      },
      "answerKey": {
        "type": "dimension_weights",
        "mostWeights": {
          "a": { "D": 2 },
          "b": { "I": 2 },
          "c": { "S": 2 },
          "d": { "C": 2 }
        },
        "leastWeights": {
          "a": { "D": -1 },
          "b": { "I": -1 },
          "c": { "S": -1 },
          "d": { "C": -1 }
        }
      },
      "explanationMd": null
    }
  ]
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "importedCount": 1,
    "assessmentVersion": 2
  }
}
```

---

#### 6.4 Generate Kode Akses Cohort B2B
`POST /api/studio/cohorts/tokens` — **Role: `owner` | `proctor`**

Membuat kode akses batch untuk peserta bimbel/sekolah/HRD dan memvalidasi ketersediaan saldo pada `credit_ledger`.

**Request Body:**
```json
{
  "assessmentId": "asm_cpns_skd_2026",
  "prefix": "BIMBEL-CPNS-2026",
  "quantity": 1,
  "maxUsesPerCode": 100,
  "expiresAt": "2027-01-31T16:59:59.000Z"
}
```

**Response `201 Created`:**
```json
{
  "success": true,
  "data": {
    "tokens": [
      {
        "id": "tok_01JFK55001",
        "code": "BIMBEL-CPNS-2026-X9K2",
        "maxUses": 100,
        "usedCount": 0,
        "expiresAt": "2027-01-31T16:59:59.000Z"
      }
    ],
    "creditBalanceRemaining": 400
  }
}
```

---

#### 6.5 Cek Saldo Kredit & Buku Besar (Credit Ledger B2B)
`GET /api/studio/credits` — **Role: `owner`**

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "organizationId": "org_bimbel_nusantara",
    "creditBalance": 400,
    "ledger": [
      { "id": "led_02", "delta": -100, "balanceAfter": 400, "reason": "cohort_token_allocation", "referenceId": "tok_01JFK55001", "createdAt": "2026-12-17T04:30:00.000Z" },
      { "id": "led_01", "delta": 500, "balanceAfter": 500, "reason": "b2b_credit_topup", "referenceId": "pay_01JFK88002", "createdAt": "2026-12-17T04:05:00.000Z" }
    ]
  }
}
```

---

#### 6.6 Generate Presigned Upload URL ke Cloudflare R2
`POST /api/media/presign` — **Role: `owner` | `author` | `psychologist`**

Digunakan oleh editor soal di `/studio` untuk mengunggah gambar figural CPNS atau file audio instruksi tes anak langsung dari browser ke Cloudflare R2 tanpa membebani payload limit Vercel (4.5 MB).

**Request Body:**
```json
{
  "fileName": "soal-figural-01.webp",
  "contentType": "image/webp",
  "fileSizeBytes": 184320,
  "folder": "questions/media"
}
```

**Response `200 OK`:**
```json
{
  "success": true,
  "data": {
    "uploadUrl": "https://assessment-media-public.r2.cloudflarestorage.com/questions/media/01JFK-soal-figural-01.webp?X-Amz-Signature=...",
    "publicUrl": "https://cdn.domainanda.com/questions/media/01JFK-soal-figural-01.webp",
    "expiresInSeconds": 120
  }
}
```

---

### Folder 7: System & Background Jobs

| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check status aplikasi, konektivitas PostgreSQL, dan Upstash Redis. |
| `POST` | `/api/inngest` | Inngest Signing Key | Endpoint eksekusi background jobs (`attempt/submitted`, render PDF, kirim email). |

---

## 6. Evolusi Skala (Fase 1 → Fase 2)

- **Fase 1 (MVP di Vercel):** Modular Monolith di Next.js + Managed PostgreSQL (pooled) + Upstash Redis + Cloudflare R2 + Inngest. Biaya operasional rendah dan *time-to-market* cepat.
- **Fase 2 (Tryout Massal / Skala Besar):** Karena `src/engine/scoring` dan `src/features/reporting/pdf` bebas dari dependensi `next/*`, *Exam Submission Pipeline* dan *Scoring/PDF Worker* dapat dipindahkan ke worker mandiri (**Node.js + BullMQ** atau **Go**) di Cloud Run / Railway / VPS, sementara Next.js di Vercel tetap melayani SEO, dashboard, dan antarmuka ujian.

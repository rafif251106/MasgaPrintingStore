# Technical Specification Document
# High-Throughput Automatic Discount Engine

**Version:** 1.0.0  
**Status:** Approved / Architecture Design  
**Author:** Senior Backend Architect & Lead Developer  
**Target Platform:** Masga Printing Store E-Commerce Ecosystem  
**Target Tech Stack:** PostgreSQL 16+, Redis 7+, RESTful API (Laravel 13 Core & Go/Node.js High-Performance Worker compatible)

---

## 1. Executive Summary & System Architecture

### 1.1 Objective
Membangun layanan mesin diskon terdistribusi (*Automatic Discount Engine*) yang fleksibel, stateless, dan berkemampuan tinggi (*high-throughput*) untuk mengevaluasi, memvalidasi, dan mengaplikasikan promosi belanja secara otomatis pada keranjang belanja (*shopping cart*) tanpa intervensi manual dari pengguna. 

Sistem ini memisahkan logika kalkulasi harga dari layanan transaksi inti e-commerce guna mengeliminasi latensi saat lonjakan *traffic* (flash sale/event promosi massal), serta memberikan keleluasaan bagi tim marketing untuk mengonfigurasi aturan diskon yang dinamis tanpa perubahan kode (*zero-code deployment*).

### 1.2 Architectural Principles
* **Decoupled Architecture:** Discount engine bertindak sebagai modul independen dengan batas domain (*bounded context*) yang jelas, berkomunikasi melalui RESTful API berlatensi rendah (< 15ms target).
* **High Read Performance via In-Memory Caching:** Redis menyimpan aturan promosi aktif (*hot rules*) dalam format terkompresi/struktur Hash & Set untuk menghindari querying berulang ke disk PostgreSQL pada setiap penambahan item ke keranjang.
* **Strict ACID & Zero Overselling Guarantee:** PostgreSQL menjamin integritas data audit dan histori penggunaan, sementara Redis dengan atomic operations (Lua Scripting) mencegah *Race Conditions* pada kupon dan promo berkuota terbatas saat event konkurensi tinggi.
* **Best-Price Guarantee Algorithm:** Mesin secara otomatis mensimulasikan semua kombinasi promo yang valid dan menentukan diskon paling menguntungkan (*optimal savings*) bagi pelanggan berdasarkan aturan *stacking* (tumpuk) maupun *non-stacking*.

### 1.3 High-Level Component Diagram

```
+-----------------------------------------------------------------------------------+
|                              Client (Web / Mobile)                                |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|                        API Gateway / Reverse Proxy (Nginx)                        |
|                 (Rate Limiting, TLS Termination, Auth Token Verification)          |
+-----------------------------------------------------------------------------------+
          |                                                       |
          | (Cart Operations)                                     | (Admin Promo Management)
          v                                                       v
+----------------------------------+            +-----------------------------------+
|    Cart & Checkout Service       |            |     Admin Promotion Management    |
+----------------------------------+            +-----------------------------------+
          |                                                       |
          | Evaluate / Reserve Discount                           | Sync Rules / Invalidate Cache
          v                                                       v
+-----------------------------------------------------------------------------------+
|                          AUTOMATIC DISCOUNT ENGINE CORE                           |
|  - Rule Parser & Filter (Date, Min-Spend, Membership, Item Match)                 |
|  - Best-Price Resolution & Combinatorics Engine (Percentage, Flat, BOGO, Tiered)  |
|  - Concurrency & Quota Guard (Atomic Lua Locks)                                   |
+-----------------------------------------------------------------------------------+
          |                                                       |
          v                                                       v
+----------------------------------+            +-----------------------------------+
|       Redis 7+ In-Memory         |            |      PostgreSQL 16 Primary        |
|  - Active Rules Hash Sets        |            |  - Promotions & Conditions Tables |
|  - Atomic Quota Counters (INCR)  |            |  - Detailed Usage Audit Ledger    |
|  - 15-Minute Reservation Leases  |            |  - Read Replicas (Reporting)      |
+----------------------------------+            +-----------------------------------+
```

---

## 2. PostgreSQL Database Schema (ERD & DDL)

Desain skema database dibangun di atas PostgreSQL menggunakan tipe data native yang efisien, seperti `JSONB` untuk parameter kondisi yang dinamis, `ENUM` untuk integritas tipe diskon, dan `NUMERIC(12, 2)` untuk mencegah pembulatan floating-point error pada nilai moneter.

### 2.1 Database Schema Diagram (Mermaid)

```mermaid
erDiagram
    PROMOTIONS ||--o{ PROMOTION_CONDITIONS : has
    PROMOTIONS ||--o{ PROMOTION_TIER_RULES : defines
    PROMOTIONS ||--o{ PROMOTION_BOGO_RULES : defines
    PROMOTIONS ||--o{ PROMOTION_USAGES : records
    PROMOTIONS ||--o{ USER_PROMOTION_COUNTERS : tracks
    USERS ||--o{ PROMOTION_USAGES : performs
    ORDERS ||--o{ PROMOTION_USAGES : applies

    PROMOTIONS {
        bigint id PK
        varchar code UK
        varchar name
        varchar discount_type
        numeric discount_value
        numeric max_discount_amount
        numeric min_order_amount
        boolean is_active
        boolean is_automatic
        boolean is_stackable
        int priority
        int total_usage_limit
        int current_usage
        int per_user_limit
        timestamptz start_date
        timestamptz end_date
        int version
    }

    PROMOTION_CONDITIONS {
        bigint id PK
        bigint promotion_id FK
        varchar condition_type
        varchar operator
        jsonb parameters
        boolean is_active
    }

    PROMOTION_TIER_RULES {
        bigint id PK
        bigint promotion_id FK
        varchar tier_level
        numeric min_spend
        numeric discount_percentage
        numeric discount_flat
    }

    PROMOTION_BOGO_RULES {
        bigint id PK
        bigint promotion_id FK
        bigint buy_variant_id
        int buy_quantity
        bigint get_variant_id
        int get_quantity
        numeric discount_percentage_on_get
        int max_bogo_sets
    }

    PROMOTION_USAGES {
        bigint id PK
        bigint promotion_id FK
        bigint user_id FK
        bigint order_id FK
        varchar coupon_code
        numeric discount_amount
        numeric original_subtotal
        numeric final_grand_total
        timestamptz created_at
    }

    USER_PROMOTION_COUNTERS {
        bigint id PK
        bigint user_id FK
        bigint promotion_id FK
        int usage_count
        timestamptz updated_at
    }
```

### 2.2 PostgreSQL DDL Implementation

```sql
-- Enums for strict type safety
CREATE TYPE discount_type_enum AS ENUM (
    'PERCENTAGE', 
    'FLAT', 
    'BOGO', 
    'TIERED'
);

CREATE TYPE condition_type_enum AS ENUM (
    'CART_MIN_AMOUNT', 
    'ITEM_MIN_QUANTITY', 
    'CATEGORY_INCLUDED', 
    'PRODUCT_INCLUDED', 
    'MEMBERSHIP_TIER_INCLUDED', 
    'PAYMENT_METHOD_INCLUDED'
);

CREATE TYPE tier_level_enum AS ENUM (
    'BRONZE', 
    'SILVER', 
    'GOLD', 
    'PLATINUM'
);

-- 1. Main Promotions Master Table
CREATE TABLE promotions (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE DEFAULT NULL, -- NULL jika promosi otomatis tanpa kupon
    name VARCHAR(150) NOT NULL,
    description TEXT,
    discount_type discount_type_enum NOT NULL,
    discount_value NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    max_discount_amount NUMERIC(12, 2) DEFAULT NULL, -- Cap nilai diskon untuk tipe PERCENTAGE
    min_order_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    is_automatic BOOLEAN NOT NULL DEFAULT TRUE,       -- TRUE: otomatis diterapkan jika syarat terpenuhi
    is_stackable BOOLEAN NOT NULL DEFAULT FALSE,     -- TRUE: dapat digabung dengan promo lain
    priority INT NOT NULL DEFAULT 0,                 -- Nilai lebih besar dievaluasi terlebih dahulu
    total_usage_limit INT DEFAULT NULL,              -- Kuota global (NULL = unlimited)
    current_usage INT NOT NULL DEFAULT 0,            -- Real-time total kupon terpakai
    per_user_limit INT DEFAULT 1,                    -- Batas penggunaan per user
    start_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ NOT NULL,
    version INT NOT NULL DEFAULT 1,                  -- Optimistic locking column
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMPTZ DEFAULT NULL
);

-- Indexing for ultra-fast candidate lookup
CREATE INDEX idx_promotions_active_lookup 
    ON promotions (is_active, is_automatic, start_date, end_date)
    WHERE deleted_at IS NULL;

CREATE INDEX idx_promotions_code 
    ON promotions (code) 
    WHERE code IS NOT NULL AND deleted_at IS NULL;

-- 2. Flexible Dynamic Conditions Table
CREATE TABLE promotion_conditions (
    id BIGSERIAL PRIMARY KEY,
    promotion_id BIGINT NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
    condition_type condition_type_enum NOT NULL,
    operator VARCHAR(20) NOT NULL DEFAULT 'EQUALS', -- EQUALS, IN, GTE, LTE, BETWEEN
    parameters JSONB NOT NULL DEFAULT '{}'::jsonb,  -- Parameter fleksibel berbasis JSONB
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_promotion_conditions_promo_id 
    ON promotion_conditions (promotion_id);

CREATE INDEX idx_promotion_conditions_params_gin 
    ON promotion_conditions USING GIN (parameters);

-- 3. Membership & Order-Tier Rules (For TIERED type)
CREATE TABLE promotion_tier_rules (
    id BIGSERIAL PRIMARY KEY,
    promotion_id BIGINT NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
    tier_level tier_level_enum NOT NULL,
    min_spend NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    discount_percentage NUMERIC(5, 2) DEFAULT 0.00,
    discount_flat NUMERIC(12, 2) DEFAULT 0.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_promotion_tier_lookup 
    ON promotion_tier_rules (promotion_id, tier_level);

-- 4. BOGO (Buy One Get One / Free Gift) Rules
CREATE TABLE promotion_bogo_rules (
    id BIGSERIAL PRIMARY KEY,
    promotion_id BIGINT NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
    buy_variant_id BIGINT NOT NULL,                  -- Varian produk pemicu
    buy_quantity INT NOT NULL DEFAULT 1,             -- Jumlah beli syarat
    get_variant_id BIGINT NOT NULL,                  -- Varian produk gratis/diskon
    get_quantity INT NOT NULL DEFAULT 1,             -- Jumlah yang didapat
    discount_percentage_on_get NUMERIC(5, 2) NOT NULL DEFAULT 100.00, -- 100% = Full Gratis
    max_bogo_sets INT DEFAULT 1,                     -- Maksimal set reward per transaksi
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_promotion_bogo_promo_id 
    ON promotion_bogo_rules (promotion_id);

-- 5. Audit Ledger: Promotion Usage History
CREATE TABLE promotion_usages (
    id BIGSERIAL PRIMARY KEY,
    promotion_id BIGINT NOT NULL REFERENCES promotions(id) ON DELETE RESTRICT,
    user_id BIGINT NOT NULL,
    order_id BIGINT NOT NULL,
    coupon_code VARCHAR(50) DEFAULT NULL,
    discount_amount NUMERIC(12, 2) NOT NULL,
    original_subtotal NUMERIC(12, 2) NOT NULL,
    final_grand_total NUMERIC(12, 2) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_promotion_order UNIQUE (promotion_id, order_id)
);

CREATE INDEX idx_promotion_usages_user_promo 
    ON promotion_usages (user_id, promotion_id);

CREATE INDEX idx_promotion_usages_created 
    ON promotion_usages (created_at DESC);

-- 6. Quick Counter Table for per-user limit checking (O(1) complexity)
CREATE TABLE user_promotion_counters (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    promotion_id BIGINT NOT NULL REFERENCES promotions(id) ON DELETE CASCADE,
    usage_count INT NOT NULL DEFAULT 0,
    last_used_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_user_promo UNIQUE (user_id, promotion_id)
);

CREATE INDEX idx_user_promo_counter_lookup 
    ON user_promotion_counters (user_id, promotion_id);
```

---

## 3. Best-Price Determination Logic Flow

Ketika pelanggan membuka keranjang belanja atau melakukan checkout, ada kemungkinan **beberapa aturan diskon berlaku secara bersamaan** (misalnya: Diskon Kategori Stiker 10%, Promo Flash Sale Flat Rp 25.000, Promo Level Gold 15%, dan Promo BOGO). Mesin kalkulasi mengeksekusi pipeline deterministik untuk menemukan harga akhir paling optimal.

### 3.1 Flowchart Alur Evaluasi Diskon

```mermaid
flowchart TD
    Start([Cart Evaluation Request]) --> FetchRules[Fetch Active Promotions from Redis Cache]
    FetchRules --> CheckDates{Is Current Timestamp Within Window?}
    CheckDates -- No --> DropPromo[Discard Promo]
    CheckDates -- Yes --> CheckQuota{Global & User Quota Available?}
    CheckQuota -- No --> DropPromo
    CheckQuota -- Yes --> ValidateConditions{Cart Matches Condition Rules?}
    
    ValidateConditions -- No --> DropPromo
    ValidateConditions -- Yes --> CalcValue[Calculate Projected Discount Value]
    
    CalcValue --> SeparateGroups{Separate Stackable vs Non-Stackable}
    
    SeparateGroups --> NonStackablePool[Pool: Non-Stackable Promos]
    SeparateGroups --> StackablePool[Pool: Stackable Promos]
    
    NonStackablePool --> FindBestNonStack[Select Single Promo with MAX Discount Value]
    StackablePool --> StackAll[Sum Eligible Stackable Discounts]
    
    FindBestNonStack --> CompareTotals{Is Best Non-Stackable > Sum of Stackable?}
    StackAll --> CompareTotals
    
    CompareTotals -- Yes --> WinnerNonStack[Apply Single Best Non-Stackable Promo]
    CompareTotals -- No --> WinnerStack[Apply Stacked Promos Sequentially with Ceiling Cap]
    
    WinnerNonStack --> CapCheck[Enforce Max Discount <= Cart Subtotal]
    WinnerStack --> CapCheck
    CapCheck --> BuildResponse[Construct Discount Breakdown & Return Response]
    BuildResponse --> End([Cart Price Finalized])
```

### 3.2 Detail Mekanisme Kalkulasi per Tipe Diskon

1. **PERCENTAGE (Diskon Persentase):**
   * Formula: `discount = (eligible_subtotal * discount_value) / 100`
   * Capping Rule: `discount = MIN(discount, max_discount_amount)` (jika `max_discount_amount` ditentukan).
   * Scope: Dapat berlaku pada seluruh keranjang atau dibatasi pada item dengan kategori/produk spesifik.

2. **FLAT (Potongan Harga Tetap):**
   * Formula: `discount = MIN(discount_value, eligible_subtotal)`
   * Menjamin diskon tidak melebihi total harga item yang memenuhi syarat (mencegah nilai negatif).

3. **BOGO (Buy X Get Y):**
   * Sistem mendeteksi keberadaan varian pemicu (`buy_variant_id`) dan varian reward (`get_variant_id`).
   * Hitung eligible sets: `sets = FLOOR(cart_qty_buy / buy_quantity)`
   * Limitasi set: `effective_sets = MIN(sets, max_bogo_sets)`
   * Hitung diskon: `discount = effective_sets * get_quantity * get_variant_price * (discount_percentage_on_get / 100)`

4. **TIERED (Diskon Berbasis Keanggotaan):**
   * Sistem membaca level member user (`BRONZE`, `SILVER`, `GOLD`, `PLATINUM`) dan total nilai keranjang.
   * Cocokkan aturan tingkat diskon pada `promotion_tier_rules`.
   * Jika memenuhi `min_spend`, berikan persentase atau flat sesuai tier tersebut.

### 3.3 Rule Stacking & Tie-Breaking Strategy
* **Stacking Order:** Jika promosi bersifat stackable, urutan pemotongan dilakukan secara bertahap:
  1. Item-level Promos (BOGO & Diskon Produk Spesifik).
  2. Category / Group-level Promos.
  3. Order-level Membership Tier Diskon.
  4. Global Cart-level Voucher / Flat Discount.
* **Tie-Breaking Rules:** Jika terdapat 2 atau lebih promo non-stackable yang menghasilkan nominal penghematan persis sama:
  1. Pilih promosi dengan nilai `priority` tertinggi.
  2. Jika priority identik, pilih promosi yang memiliki `end_date` paling dekat (menghabiskan promo yang hampir kedaluwarsa terlebih dahulu).
  3. Jika masih identik, pilih promo dengan ID terlama (`id ASC`).

---

## 4. RESTful API Specifications

Semua endpoint dilindungi oleh HTTPS, menggunakan standard JSON payload, dan mengembalikan response terstandarisasi dengan HTTP status code yang tepat.

### 4.1 Modul Publik / Pelanggan (Public & Customer Module)

| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/discounts/evaluate-cart` | Bearer Token (Sanctum) | Menghitung diskon otomatis terbaik pada keranjang belanja dan memvalidasi kupon opsional. |
| `POST` | `/api/v1/discounts/validate-coupon` | Bearer Token (Sanctum) | Mengecek validitas satu kode voucher spesifik terhadap kondisi keranjang aktif. |
| `GET`  | `/api/v1/discounts/active-promotions`| Public / Optional Auth | Mengambil daftar promosi aktif yang saat ini tersedia untuk umum. |
| `POST` | `/api/v1/discounts/reserve-quota` | Bearer Token (Sanctum) | Mengunci kuota diskon (15 menit lease) saat checkout dibuat sebelum pembayaran. |

#### Detailed Endpoint: `POST /api/v1/discounts/evaluate-cart`
* **Request Body:**
```json
{
  "coupon_code": "HEMAT50K",
  "membership_tier": "GOLD",
  "payment_method": "MIDTRANS_BCA_VA",
  "items": [
    {
      "product_id": 12,
      "variant_id": 34,
      "category_id": 2,
      "name": "Stiker Vinyl Glossy A3+",
      "unit_price": 25000.00,
      "quantity": 10
    },
    {
      "product_id": 18,
      "variant_id": 45,
      "category_id": 3,
      "name": "Stiker Hologram Custom",
      "unit_price": 40000.00,
      "quantity": 2
    }
  ]
}
```

* **Success Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Discount calculation completed successfully",
  "data": {
    "summary": {
      "original_subtotal": 330000.00,
      "total_discount": 50000.00,
      "net_subtotal": 280000.00,
      "applicable_promotions_count": 2
    },
    "applied_discounts": [
      {
        "promotion_id": 105,
        "name": "Diskon Member Gold 10%",
        "type": "TIERED",
        "code": null,
        "is_automatic": true,
        "is_stackable": true,
        "deduction_amount": 33000.00,
        "description": "Potongan 10% untuk member Gold dengan belanja min Rp 200.000"
      },
      {
        "promotion_id": 88,
        "name": "Kupon Spesial Cetak",
        "type": "FLAT",
        "code": "HEMAT50K",
        "is_automatic": false,
        "is_stackable": true,
        "deduction_amount": 17000.00,
        "description": "Potongan flat voucher hemat belanja"
      }
    ],
    "ineligible_promotions": [
      {
        "promotion_id": 42,
        "name": "Flash Sale Vinyl BOGO",
        "reason": "Kuantitas belum memenuhi syarat beli minimal 20 lembar"
      }
    ]
  }
}
```

* **Error Response (`422 Unprocessable Content`):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "coupon_code": ["Kupon 'HEMAT50K' telah habis atau masa berlakunya telah berakhir."]
  }
}
```

---

### 4.2 Modul Admin (Admin Promotion Management Module)

Membutuhkan middleware `auth:sanctum` dan otorisasi role `penjual` / `admin`.

| Method | Endpoint | Auth | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET`    | `/api/v1/admin/promotions` | Admin Bearer Token | Menampilkan daftar promosi dengan filter status, tipe, dan pagination. |
| `POST`   | `/api/v1/admin/promotions` | Admin Bearer Token | Membuat promosi baru beserta condition & tier rules. |
| `GET`    | `/api/v1/admin/promotions/{id}` | Admin Bearer Token | Mengambil detail aturan dan statistik promosi tertentu. |
| `PUT`    | `/api/v1/admin/promotions/{id}` | Admin Bearer Token | Memperbarui parameter promosi dan melakukan refresh cache Redis. |
| `PATCH`  | `/api/v1/admin/promotions/{id}/toggle-status` | Admin Bearer Token | Mengaktifkan atau menonaktifkan promosi secara instan. |
| `DELETE` | `/api/v1/admin/promotions/{id}` | Admin Bearer Token | Soft-delete promosi dan menghapusnya dari daftar cache aktif. |
| `GET`    | `/api/v1/admin/promotions/{id}/usage-report` | Admin Bearer Token | Laporan analytics penggunaan kupon, conversion rate, dan total subsidi. |

#### Detailed Endpoint: `POST /api/v1/admin/promotions`
* **Request Body:**
```json
{
  "code": "FLASHPRINT20",
  "name": "Flash Sale Stiker Percetakan 20%",
  "description": "Diskon 20% khusus kategori stiker dan label",
  "discount_type": "PERCENTAGE",
  "discount_value": 20.00,
  "max_discount_amount": 50000.00,
  "min_order_amount": 100000.00,
  "is_automatic": true,
  "is_stackable": false,
  "priority": 10,
  "total_usage_limit": 1000,
  "per_user_limit": 1,
  "start_date": "2026-12-01T00:00:00+07:00",
  "end_date": "2026-12-05T23:59:59+07:00",
  "conditions": [
    {
      "condition_type": "CATEGORY_INCLUDED",
      "operator": "IN",
      "parameters": {
        "category_ids": [1, 2, 4]
      }
    },
    {
      "condition_type": "MEMBERSHIP_TIER_INCLUDED",
      "operator": "IN",
      "parameters": {
        "allowed_tiers": ["SILVER", "GOLD", "PLATINUM"]
      }
    }
  ]
}
```

* **Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Promotion rule created and warm-cached to Redis successfully",
  "data": {
    "id": 106,
    "code": "FLASHPRINT20",
    "name": "Flash Sale Stiker Percetakan 20%",
    "discount_type": "PERCENTAGE",
    "discount_value": 20.00,
    "max_discount_amount": 50000.00,
    "min_order_amount": 100000.00,
    "is_active": true,
    "current_usage": 0,
    "total_usage_limit": 1000,
    "created_at": "2026-11-12T21:30:00Z"
  }
}
```

---

## 5. Concurrency & Race Condition Strategy

Pada event flash sale skala besar, kuota promosi terbatas (misal 500 kupon) dapat diserbu oleh 50.000 request per detik secara bersamaan. Solusi tradisional seperti `SELECT COUNT(*)` atau `UPDATE promotions SET current_usage = current_usage + 1` pada database relasional akan mengalami:
1. **Overselling (Bug Kelebihan Kupon Terpakai):** Terjadi ketika ratusan worker membaca `current_usage = 499` secara paralel sebelum update pertama tersimpan.
2. **Database Deadlock / Thread Contention:** Baris tabel `promotions` terkunci terus-menerus sehingga antrean transaksi macet (*bottleneck*).

### 5.1 Multi-Tier Concurrency Architecture

```
[ Incoming Concurrent Requests (e.g., 50k req/s) ]
                       |
                       v
    +--------------------------------------+
    |    Tier 1: Redis Atomic Reservation  |  <--- Zero database load
    |       (Lua Script Execution)         |       Returns in < 1.5ms
    +--------------------------------------+
           |                        |
       (Quota Full)            (Quota Reserved)
           |                        |
           v                        v
     Reject (422)        Generate Lease ID (TTL 15 Min)
                                    |
                                    v
                       +---------------------------------------+
                       | Tier 2: PostgreSQL Order Transaction  |
                       |       (Optimistic Version Check)      |
                       +---------------------------------------+
                                    |
                                    v
                       +---------------------------------------+
                       | Tier 3: Async Usage Ledger Stream     |
                       |       (Kafka / RabbitMQ / Debezium)   |
                       +---------------------------------------+
```

### 5.2 Atomic Redis Lua Script for Quota Reservation
Eksekusi di dalam Redis bersifat *single-threaded* dan menjamin operasi pengecekan kuota global dan limit per-user berlangsung secara atomik tanpa race condition.

```lua
-- KEYS[1]: promo:quota:{promo_id}
-- KEYS[2]: promo:user_usage:{promo_id}:{user_id}
-- ARGV[1]: max_total_limit
-- ARGV[2]: per_user_limit
-- ARGV[3]: reservation_ttl_seconds

local current_total = tonumber(redis.call('GET', KEYS[1]) or '0')
local user_used = tonumber(redis.call('GET', KEYS[2]) or '0')
local max_total = tonumber(ARGV[1])
local max_user = tonumber(ARGV[2])

-- 1. Check Global Limit
if max_total > 0 and current_total >= max_total then
    return {0, "GLOBAL_QUOTA_EXHAUSTED"}
end

-- 2. Check Per-User Limit
if max_user > 0 and user_used >= max_user then
    return {0, "USER_LIMIT_EXCEEDED"}
end

-- 3. Atomic Increment
redis.call('INCR', KEYS[1])
redis.call('INCR', KEYS[2])

-- Optional: set expiry on user usage if limited window
if tonumber(ARGV[3]) > 0 then
    redis.call('EXPIRE', KEYS[2], tonumber(ARGV[3]))
end

return {1, "RESERVED_SUCCESSFULLY"}
```

### 5.3 Lease Release & Rollback Mechanism
* **Penyelesaian Transaksi (Commit):** Ketika pesanan sukses dibayar, data usage dicatat permanen ke tabel `promotion_usages` dan counter di `user_promotion_counters` PostgreSQL.
* **Pembatalan / Expired (Rollback):** Jika pembayaran gagal atau melewati batas waktu 15 menit, worker memanggil script kompensasi:
  ```lua
  redis.call('DECR', KEYS[1]) -- Mengembalikan kuota promo
  redis.call('DECR', KEYS[2]) -- Mengembalikan kuota per-user
  ```

---

## 6. Redis Caching & Invalidation Architecture

### 6.1 Redis Key Design Patterns
* `promo:active:list` -> `Set` berisi ID promosi yang sedang aktif secara waktu.
* `promo:detail:{promo_id}` -> `Hash` menyimpan atribut promo (diskon, tipe, batas, prioritas, json syarat).
* `promo:quota:{promo_id}` -> `Integer` counter total penggunaan saat ini.
* `promo:user_usage:{promo_id}:{user_id}` -> `Integer` counter pemakaian promo oleh spesifik pengguna.
* `promo:reservation:{reservation_id}` -> `String` status penahanan kuota pesanan dengan TTL (Time-To-Live) 900 detik (15 menit).

### 6.2 Cache Invalidation & Warming Policy
1. **Write-Through / Event-Driven Eviction:** Setiap kali admin mengubah atau menonaktifkan promo melalui API Admin, event `PromotionUpdatedEvent` dipancarkan:
   * Key `promo:detail:{promo_id}` dihapus atau diperbarui seketika.
   * `promo:active:list` disinkronkan kembali.
2. **Pre-Warming Flash Sale:** 10 menit sebelum promosi besar aktif (`start_date`), cron job sistem memuat aturan promo dan menginisialisasi counter kuota di Redis, menghindari *cache avalanche* saat promo dimulai.

---

## 7. Scalability & Operational Considerations

1. **Horizontal Scaling of Engine Workers:** Mesin kalkulasi diskon dirancang sepenuhnya *stateless*. Instance aplikasi dapat diskalakan secara dinamis (*Horizontal Pod Autoscaling* di Kubernetes) berdasarkan metrik CPU load dan HTTP Request rate.
2. **Read Replica Decoupling:** Modul pelaporan analitik admin (`/usage-report`) diarahkan langsung ke PostgreSQL Read Replica untuk memastikan kueri agregasi besar tidak mengganggu transaksi operasional utama.
3. **Graceful Degradation:** Jika Redis mengalami gangguan sementara (*failover*), sistem beralih ke *Safe Fallback Mode* di mana promosi otomatis dievaluasi langsung via PostgreSQL dengan rate-limiting ketat pada level Gateway.

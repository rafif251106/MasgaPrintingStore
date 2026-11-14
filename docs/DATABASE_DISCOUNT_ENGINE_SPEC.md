# Spesifikasi Teknis Arsitektur — Database Diskon Otomatis
**Masga Printing Store** · `be-masga` (Laravel 11 · MySQL/PostgreSQL)

> Dokumen ini mencakup skema database, alur logika, dokumentasi API, dan aturan prioritas diskon untuk sistem *Automatic Discount Engine* yang sudah terintegrasi di project ini.

---

## Daftar Isi

1. [Arsitektur Sistem](#1-arsitektur-sistem)
2. [Skema Database (ERD)](#2-skema-database-erd)
3. [Alur Logika Penentuan Diskon](#3-alur-logika-penentuan-diskon)
4. [Dokumentasi API Endpoint](#4-dokumentasi-api-endpoint)
5. [Aturan Prioritas Diskon (Conflict Resolution)](#5-aturan-prioritas-diskon-conflict-resolution)
6. [Strategi Konkurensi & Skalabilitas](#6-strategi-konkurensi--skalabilitas)

---

## 1. Arsitektur Sistem

### 1.1 Pola Arsitektur: Structured Monolith (Modular)

Project menggunakan **Monolith Terstruktur** dengan pemisahan tanggung jawab yang jelas:

```
be-masga/
├── app/
│   ├── Http/Controllers/
│   │   ├── Admin/DiscountRuleController.php   ← CRUD aturan diskon (admin)
│   │   ├── CartController.php                 ← Kalkulasi diskon real-time
│   │   └── CheckoutController.php             ← Validasi final + order placement
│   ├── Models/
│   │   ├── DiscountRule.php                   ← Model aturan diskon
│   │   ├── Product.php                        ← Relasi HasMany → DiscountRule
│   │   └── ProductVariant.php                 ← Acuan harga per varian
│   └── Services/
│       └── DiscountService.php                ← Engine kalkulasi diskon
└── database/migrations/
    └── 2026_11_02_000008_create_discount_rules_table.php
```

**Keuntungan Monolith Terstruktur:**
- Kalkulasi diskon terjadi dalam satu proses transaksi database (ACID).
- Tidak ada network overhead antar-service saat flash sale.
- Mudah di-upgrade ke Microservices bila kebutuhan skala meningkat.

---

## 2. Skema Database (ERD)

### 2.1 Tabel Utama yang Terlibat

```sql
-- ============================================================
-- TABEL INTI SISTEM DISKON
-- ============================================================

-- Tabel Aturan Diskon (sudah ada di project)
CREATE TABLE discount_rules (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    product_id       BIGINT UNSIGNED NOT NULL,              -- Diskon berlaku per produk
    name             VARCHAR(100)    NOT NULL,              -- Label promosi (mis. "Flash Sale Stiker")
    condition_type   ENUM('min_order_amount', 'min_quantity') NOT NULL,
    condition_value  DECIMAL(12,2)   NOT NULL,              -- Nilai ambang batas (Rp atau qty)
    discount_type    ENUM('percentage', 'fixed') NOT NULL,  -- Tipe potongan
    discount_value   DECIMAL(12,2)   NOT NULL,              -- Nilai diskon (% atau Rp)
    is_active        TINYINT(1)      NOT NULL DEFAULT 1,
    created_at       TIMESTAMP       NULL,

    CONSTRAINT fk_dr_product FOREIGN KEY (product_id)
        REFERENCES products(id) ON DELETE CASCADE,

    INDEX idx_product_active (product_id, is_active)        -- Index untuk query cepat
);

-- ============================================================
-- TABEL EKSTENSI YANG DIREKOMENDASIKAN (Roadmap Fase 2)
-- ============================================================

-- Ekstensi: Rentang Waktu Validitas Diskon
ALTER TABLE discount_rules
    ADD COLUMN starts_at    TIMESTAMP NULL AFTER is_active,  -- Jadwal mulai
    ADD COLUMN ends_at      TIMESTAMP NULL AFTER starts_at,  -- Jadwal berakhir
    ADD COLUMN max_uses     INT UNSIGNED NULL,               -- Batas penggunaan total
    ADD COLUMN used_count   INT UNSIGNED NOT NULL DEFAULT 0, -- Counter penggunaan
    ADD COLUMN priority     TINYINT UNSIGNED NOT NULL DEFAULT 10; -- Bobot prioritas (1=tertinggi)

-- Ekstensi: Riwayat Penggunaan Diskon (Audit Trail)
CREATE TABLE discount_usage_logs (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    discount_rule_id BIGINT UNSIGNED NOT NULL,
    order_id         BIGINT UNSIGNED NOT NULL,
    user_id          BIGINT UNSIGNED NOT NULL,
    discount_amount  DECIMAL(12,2)   NOT NULL,
    applied_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_dul_rule  FOREIGN KEY (discount_rule_id) REFERENCES discount_rules(id),
    CONSTRAINT fk_dul_order FOREIGN KEY (order_id)         REFERENCES orders(id),
    CONSTRAINT fk_dul_user  FOREIGN KEY (user_id)          REFERENCES users(id),

    INDEX idx_rule_applied (discount_rule_id, applied_at)
);

-- Ekstensi: Kode Promo / Kupon
CREATE TABLE promo_codes (
    id               BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    discount_rule_id BIGINT UNSIGNED NOT NULL,
    code             VARCHAR(50)     NOT NULL UNIQUE,        -- "MASGA50"
    max_uses         INT UNSIGNED    NULL,
    used_count       INT UNSIGNED    NOT NULL DEFAULT 0,
    is_active        TINYINT(1)      NOT NULL DEFAULT 1,
    created_at       TIMESTAMP       NULL,

    CONSTRAINT fk_pc_rule FOREIGN KEY (discount_rule_id) REFERENCES discount_rules(id),
    INDEX idx_code_active (code, is_active)
);
```

### 2.2 Relasi Antar Tabel (ERD Ringkas)

```
users (id) ──────────────────────┐
                                  ▼
products (id) ──────► discount_rules (id) ──────► discount_usage_logs
     ▲                     ▲
     │                     │
product_variants        promo_codes
     ▲
     │
 cart_items ──────► carts ──────► orders
```

---

## 3. Alur Logika Penentuan Diskon

### 3.1 Decision Tree (Diagram)

```
Permintaan masuk (GET /cart atau POST /checkout)
        │
        ▼
[ Ambil semua discount_rules aktif untuk produk ]
        │
        ├─ Kosong? ──► Harga normal, tidak ada diskon
        │
        ▼
[ Loop setiap rule ]
        │
        ├─ condition_type == 'min_quantity'    AND  qty >= condition_value  → ELIGIBLE
        ├─ condition_type == 'min_order_amount' AND subtotal >= condition_value → ELIGIBLE
        └─ Tidak memenuhi syarat → SKIP
                │
                ▼
        [ Hitung nilai potongan ]
                │
                ├─ discount_type == 'percentage' → potongan = subtotal × (discount_value / 100)
                └─ discount_type == 'fixed'      → potongan = min(subtotal, discount_value)
                │
                ▼
        [ Simpan rule dengan nilai potongan TERBESAR ]  ← Best-Price Guarantee
                │
                ▼
        [ Kembalikan: final_subtotal = subtotal - best_discount ]
```

### 3.2 Pseudocode — `DiscountService::calculateForVariant()`

```php
function calculateForVariant(variant, quantity):
    unitPrice       = variant.price
    originalTotal   = unitPrice * quantity
    bestDiscount    = 0
    bestRule        = null

    activeRules = variant.product.discountRules
                        .where('is_active', true)
                        // Fase 2: .where('starts_at', '<=', now())
                        //         .where('ends_at',   '>=', now())

    foreach rule in activeRules:
        eligible = false

        if rule.condition_type == 'min_quantity':
            eligible = (quantity >= rule.condition_value)
        elif rule.condition_type == 'min_order_amount':
            eligible = (originalTotal >= rule.condition_value)

        if eligible:
            if rule.discount_type == 'percentage':
                calculated = originalTotal * rule.discount_value / 100
            else:  // 'fixed'
                calculated = min(originalTotal, rule.discount_value)

            if calculated > bestDiscount:          // Best-Price Guarantee
                bestDiscount = calculated
                bestRule     = rule

    if bestDiscount <= 0:
        return { has_discount: false, final_subtotal: originalTotal }

    return {
        has_discount:          true,
        original_subtotal:     originalTotal,
        discount_amount:       bestDiscount,
        final_subtotal:        originalTotal - bestDiscount,
        discount_percentage:   (bestDiscount / originalTotal) * 100,
        applied_rule:          bestRule
    }
```

---

## 4. Dokumentasi API Endpoint

> **Base URL:** `http://localhost:8000/api`
> **Auth:** Bearer Token (Laravel Sanctum)
> **Format:** `application/json`

### 4.1 Endpoint Publik (User / Buyer)

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| `GET` | `/cart` | Ambil keranjang + kalkulasi diskon otomatis | ✅ Sanctum |
| `POST` | `/cart` | Tambah item ke keranjang | ✅ Sanctum |
| `PUT` | `/cart/{id}` | Update quantity + recalculate diskon | ✅ Sanctum |
| `DELETE` | `/cart/{id}` | Hapus item | ✅ Sanctum |
| `POST` | `/checkout` | Buat order (diskon divalidasi ulang di server) | ✅ Sanctum |
| `GET` | `/products/{id}` | Detail produk termasuk info diskon aktif | ❌ Publik |

---

#### `GET /cart` — Response `200 OK`

```json
{
  "data": {
    "items": [
      {
        "id": 12,
        "quantity": 10,
        "variant": { "id": 3, "label": "5x5 cm", "price": "9000.00" },
        "pricing": {
          "has_discount": true,
          "original_unit_price": 9000,
          "discounted_unit_price": 7200,
          "original_subtotal": 90000,
          "discount_amount": 18000,
          "final_subtotal": 72000,
          "discount_percentage": 20.0,
          "applied_rule": {
            "id": 5,
            "name": "Diskon 20% min 10 pcs",
            "condition_type": "min_quantity",
            "condition_value": 10,
            "discount_type": "percentage",
            "discount_value": 20
          }
        }
      }
    ],
    "subtotal": 90000,
    "discount_total": 18000,
    "grand_total": 72000,
    "has_discount": true
  }
}
```

---

#### `POST /checkout` — Request & Response

**Request Body:**
```json
{
  "address_id": 2,
  "shipping_service": "JNE REG",
  "shipping_cost": 27100,
  "notes": "Tolong cetak dengan warna vivid"
}
```

**Response `201 Created`:**
```json
{
  "message": "Pesanan berhasil dibuat",
  "data": {
    "order_number": "ORD-20261114-0042",
    "subtotal": 90000,
    "discount_total": 18000,
    "shipping_cost": 27100,
    "grand_total": 99100,
    "payment_url": "https://app.sandbox.midtrans.com/snap/..."
  }
}
```

---

### 4.2 Endpoint Admin (Manajemen Aturan Diskon)

> **Prefix:** `/admin` · **Guard:** `auth:sanctum` + middleware `admin`

| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| `GET` | `/admin/products/{productId}/discount-rules` | List aturan diskon produk |
| `POST` | `/admin/products/{productId}/discount-rules` | Buat aturan diskon baru |
| `GET` | `/admin/discount-rules/{id}` | Detail satu aturan |
| `PUT` | `/admin/discount-rules/{id}` | Update penuh |
| `PATCH` | `/admin/discount-rules/{id}` | Update sebagian |
| `DELETE` | `/admin/discount-rules/{id}` | Hapus aturan |
| `PATCH` | `/admin/discount-rules/{id}/toggle-active` | Aktifkan / nonaktifkan |

---

#### `POST /admin/products/{productId}/discount-rules`

**Request Body:**
```json
{
  "name": "Flash Sale Stiker — Diskon 20%",
  "condition_type": "min_quantity",
  "condition_value": 10,
  "discount_type": "percentage",
  "discount_value": 20,
  "is_active": true
}
```

**Validasi Field:**

| Field | Aturan |
|-------|--------|
| `name` | required · string · max:100 |
| `condition_type` | required · `min_order_amount` atau `min_quantity` |
| `condition_value` | required · numeric · min:0 |
| `discount_type` | required · `percentage` atau `fixed` |
| `discount_value` | required · numeric · min:0.01 · jika `percentage` → max:100 |
| `is_active` | boolean · default: true |

**Response `201 Created`:**
```json
{
  "message": "Aturan diskon berhasil dibuat.",
  "data": {
    "id": 7,
    "product_id": 4,
    "name": "Flash Sale Stiker — Diskon 20%",
    "condition_type": "min_quantity",
    "condition_value": "10.00",
    "discount_type": "percentage",
    "discount_value": "20.00",
    "is_active": true,
    "created_at": "2026-11-14T00:00:00.000000Z"
  }
}
```

---

## 5. Aturan Prioritas Diskon (Conflict Resolution)

### 5.1 Prinsip: Best-Price Guarantee

Ketika sebuah produk memiliki **lebih dari satu aturan aktif** yang eligible secara bersamaan, sistem **tidak menumpuk semua diskon**. Sistem memilih **satu aturan dengan penghematan terbesar bagi pembeli**.

```
Contoh Kasus:
  Produk: Sticker Transparan Bening  |  Harga: Rp 9.000/pcs  |  Qty: 20

  Subtotal: Rp 180.000

  Rule A: min_quantity=10,      discount=percentage(15%) → hemat Rp 27.000
  Rule B: min_order_amount=100k, discount=fixed(Rp 30.000) → hemat Rp 30.000  ✅ MENANG
  Rule C: min_quantity=5,        discount=percentage(10%) → hemat Rp 18.000

  Final: Rp 180.000 − Rp 30.000 = Rp 150.000
```

### 5.2 Tabel Hirarki Prioritas

| Level | Kondisi | Perilaku Sistem |
|-------|---------|-----------------|
| 1 | Hanya 1 rule eligible | Langsung diterapkan |
| 2 | Banyak rule eligible | Pilih `discount_amount` terbesar |
| 3 | Tidak ada rule eligible | Harga normal |
| 4 | `is_active = false` | Rule diabaikan sepenuhnya |

### 5.3 Fase 2 — Stackable Discount (Roadmap)

Untuk mendukung kombinasi diskon (produk + gratis ongkir), tambahkan:

```sql
ALTER TABLE discount_rules
    ADD COLUMN is_stackable TINYINT(1)  NOT NULL DEFAULT 0,  -- Boleh ditumpuk?
    ADD COLUMN stack_group  VARCHAR(50) NULL;                -- 'product' | 'shipping'
```

**Aturan Stacking:**
- Diskon dari grup **berbeda** (`product` + `shipping`) → **boleh ditumpuk**
- Diskon dalam grup yang **sama** → hanya yang terbesar menang

---

## 6. Strategi Konkurensi & Skalabilitas

### 6.1 Penanganan Flash Sale (Race Condition)

```php
// Atomic lock menggunakan DB pessimistic locking
DB::transaction(function () use ($ruleId, $maxUses) {
    $rule = DiscountRule::lockForUpdate()->find($ruleId);

    if ($rule->used_count >= $rule->max_uses) {
        throw new \Exception('Kuota diskon habis.');
    }

    $rule->increment('used_count');
});
```

```sql
-- Alternatif: Atomic UPDATE dengan guard di SQL level
UPDATE discount_rules
SET    used_count = used_count + 1
WHERE  id = ?
  AND  (max_uses IS NULL OR used_count < max_uses);
-- Jika affected_rows = 0 → kuota habis
```

### 6.2 Caching (Rekomendasi Redis — Fase 2)

```php
// Cache active rules per product selama 5 menit
$rules = Cache::remember("discount_rules:{$productId}", 300, fn () =>
    DiscountRule::where('product_id', $productId)
                ->where('is_active', true)
                ->get()
);

// Invalidate saat admin update/toggle
Cache::forget("discount_rules:{$rule->product_id}");
```

### 6.3 Index Database

```sql
-- Index utama (sudah direkomendasikan)
CREATE INDEX idx_product_active ON discount_rules (product_id, is_active);

-- Fase 2: time-based discounts
CREATE INDEX idx_active_time ON discount_rules (is_active, starts_at, ends_at);

-- Audit log
CREATE INDEX idx_rule_applied ON discount_usage_logs (discount_rule_id, applied_at);
```

---

## Ringkasan Status Implementasi

| Fitur | Status | Lokasi |
|-------|--------|--------|
| Diskon persentase | ✅ Done | `DiscountService.php` |
| Diskon nominal (flat) | ✅ Done | `DiscountService.php` |
| Kondisi min. quantity | ✅ Done | `discount_rules` migration |
| Kondisi min. order amount | ✅ Done | `discount_rules` migration |
| Best-Price Guarantee | ✅ Done | `DiscountService::calculateForVariant()` |
| Admin CRUD aturan diskon | ✅ Done | `DiscountRuleController.php` |
| Integrasi Cart | ✅ Done | `CartController.php` |
| Integrasi Checkout | ✅ Done | `CheckoutController.php` |
| OpenAPI Spec | ✅ Done | `public/api.json` |
| Diskon berbasis waktu (starts/ends) | 🔲 Fase 2 | — |
| Kode promo / kupon | 🔲 Fase 2 | — |
| Redis caching | 🔲 Fase 2 | — |
| Stackable discount (ongkir gratis) | 🔲 Fase 2 | — |
| Riwayat penggunaan (audit log) | 🔲 Fase 2 | — |
| BOGO (Beli X Dapat Y) | 🔲 Fase 3 | — |
| Diskon per level loyalitas | 🔲 Fase 3 | — |

---

*Dokumen ini dibuat berdasarkan kode aktual repository `be-masga`. · 14 November 2026*

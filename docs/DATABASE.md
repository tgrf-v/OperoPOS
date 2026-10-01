# Rancangan Basis Data Relasional (Database & Domain Model)

Dokumen ini mendefinisikan skema basis data relasional (*relational database schema*) standar SQL (kompatibel penuh dengan PostgreSQL) yang bersih, modular, dan teroptimasi untuk performa tinggi, bebas dari ketergantungan pola internal framework warisan.

---

## 1. Konvensi Arsitektur Basis Data
- **Penamaan Tabel**: Huruf kecil, bentuk jamak dengan pemisah garis bawah (snake_case), misal: `partners`, `products`, `purchase_orders`.
- **Primary Key**: UUIDv7 atau BIGSERIAL Integer terindeks untuk efisiensi kueri gabungan (*JOIN*).
- **Audit Trails**: Setiap tabel transaksi wajib memiliki kolom `created_at` (TIMESTAMP WITH TIME ZONE), `updated_at` (TIMESTAMP WITH TIME ZONE), `created_by` (FK -> users), dan `updated_by` (FK -> users).
- **Penanganan Nilai Moneter**: Seluruh kolom harga dan nominal mata uang wajib menggunakan tipe data numerik presisi tinggi: `NUMERIC(16, 4)` atau `NUMERIC(16, 2)` untuk meniadakan galat pembulatan floating-point.
- **Integritas Referensial**: Seluruh foreign key wajib dilengkapi aturan `ON DELETE RESTRICT` pada data transaksi finansial untuk mencegah penghapusan data induk yang memiliki riwayat transaksi (*orphan records*).

---

## 2. Diagram Relasi Entitas Inti (Core ERD)

```
+--------------------+        +---------------------+        +--------------------+
|      partners      |<-------|   purchase_orders   |------->| purchase_order_    |
| (Kontak & Vendor)  |   1:M  | (Pesanan Pembelian) |  1:M   |      lines         |
+--------------------+        +---------------------+        +--------------------+
          ^                             | 1:M                          |
          |                             v                              v
          |                   +---------------------+        +--------------------+
          +-------------------|   stock_pickings    |------->|    stock_moves     |
          |                   | (Surat Jalan/SJ)    |  1:M   | (Pergerakan Barang)|
          |                   +---------------------+        +--------------------+
          |                             |                              |
          v                             v                              v
+--------------------+        +---------------------+        +--------------------+
|     invoices       |------->|    invoice_lines    |        |      products      |
| (Faktur/Tagihan)   |  1:M   | (Baris Rincian Item)|        |  (Katalog Produk)  |
+--------------------+        +---------------------+        +--------------------+
          ^                                                            ^
          |                                                            |
          +------------------------------------+                       |
                                               | 1:M                   | 1:M
+--------------------+        +---------------------+                  |
|     pos_orders     |------->|   pos_order_lines   |------------------+
| (Transaksi Kasir)  |  1:M   |    (Item Struk)     |
+--------------------+        +---------------------+
          |
          v 1:M
+--------------------+
|    pos_payments    |
| (Rincian Bayar)    |
+--------------------+
```

---

## 3. Skema Definisi Tabel Lengkap (DDL SQL)

### 3.1 Domain Pengguna & Otorisasi

```sql
-- Tabel Pengguna Sistem
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    role VARCHAR(50) NOT NULL DEFAULT 'user', -- 'admin', 'manager', 'cashier', 'warehouse', 'finance'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

### 3.2 Domain Kontak (Partners)

```sql
CREATE TYPE partner_type AS ENUM ('company', 'individual');
CREATE TYPE address_type AS ENUM ('default', 'invoice', 'delivery', 'private', 'other');

CREATE TABLE partners (
    id BIGSERIAL PRIMARY KEY,
    type partner_type NOT NULL DEFAULT 'individual',
    name VARCHAR(255) NOT NULL,
    parent_id BIGINT REFERENCES partners(id) ON DELETE SET NULL,
    address_type address_type NOT NULL DEFAULT 'default',
    street VARCHAR(255),
    street2 VARCHAR(255),
    city VARCHAR(100),
    state_province VARCHAR(100),
    postal_code VARCHAR(20),
    country_code VARCHAR(2), -- Format ISO2, misal: 'ID'
    email VARCHAR(255),
    phone VARCHAR(50),
    mobile VARCHAR(50),
    vat_number VARCHAR(50), -- NPWP / Tax ID
    is_customer BOOLEAN NOT NULL DEFAULT TRUE,
    is_vendor BOOLEAN NOT NULL DEFAULT FALSE,
    payment_terms_days INTEGER NOT NULL DEFAULT 0, -- 0 = Cash/Immediate, 30 = Net 30
    credit_limit NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_partners_name ON partners(name);
CREATE INDEX idx_partners_parent ON partners(parent_id);
CREATE INDEX idx_partners_email ON partners(email);
CREATE INDEX idx_partners_role ON partners(is_customer, is_vendor);

-- Rekening Bank Rekanan
CREATE TABLE partner_bank_accounts (
    id BIGSERIAL PRIMARY KEY,
    partner_id BIGINT NOT NULL REFERENCES partners(id) ON DELETE CASCADE,
    bank_name VARCHAR(100) NOT NULL,
    account_number VARCHAR(100) NOT NULL,
    account_holder_name VARCHAR(255) NOT NULL,
    swift_bic VARCHAR(50),
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_partner_banks_partner ON partner_bank_accounts(partner_id);
```

### 3.3 Domain Produk & Satuan Ukuran (Products & UoM)

```sql
CREATE TYPE product_type AS ENUM ('storable', 'consumable', 'service');

-- Kategori Produk Hierarkis
CREATE TABLE product_categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id BIGINT REFERENCES product_categories(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Satuan Unit Ukuran
CREATE TABLE units_of_measure (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL, -- 'Unit', 'Kg', 'Gram', 'Liter', 'Meter'
    symbol VARCHAR(10) NOT NULL, -- 'Pcs', 'Kg', 'L'
    category VARCHAR(50) NOT NULL -- 'Unit', 'Weight', 'Volume', 'Length'
);

-- Master Produk
CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100) UNIQUE,
    category_id BIGINT REFERENCES product_categories(id) ON DELETE RESTRICT,
    uom_id BIGINT NOT NULL REFERENCES units_of_measure(id) ON DELETE RESTRICT,
    type product_type NOT NULL DEFAULT 'storable',
    sale_price NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    cost_price NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    available_in_pos BOOLEAN NOT NULL DEFAULT TRUE,
    pos_category_id BIGINT REFERENCES product_categories(id) ON DELETE SET NULL,
    image_url VARCHAR(500),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_barcode ON products(barcode);
CREATE INDEX idx_products_pos ON products(available_in_pos, category_id);
```

### 3.4 Domain Pengadaan & Pembelian (Purchasing)

```sql
CREATE TYPE purchase_status AS ENUM ('draft', 'rfq_sent', 'confirmed', 'done', 'cancelled');

CREATE TABLE purchase_orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL, -- misal: 'PO-2026-00001'
    partner_id BIGINT NOT NULL REFERENCES partners(id) ON DELETE RESTRICT,
    order_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expected_arrival TIMESTAMPTZ,
    status purchase_status NOT NULL DEFAULT 'draft',
    amount_untaxed NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_tax NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_total NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_purchase_orders_partner ON purchase_orders(partner_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);

CREATE TABLE purchase_order_lines (
    id BIGSERIAL PRIMARY KEY,
    purchase_order_id BIGINT NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    description TEXT,
    quantity_ordered NUMERIC(12, 4) NOT NULL,
    quantity_received NUMERIC(12, 4) NOT NULL DEFAULT 0.0000,
    quantity_billed NUMERIC(12, 4) NOT NULL DEFAULT 0.0000,
    unit_price NUMERIC(16, 2) NOT NULL,
    tax_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    subtotal NUMERIC(16, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_po_lines_order ON purchase_order_lines(purchase_order_id);
CREATE INDEX idx_po_lines_product ON purchase_order_lines(product_id);
```

### 3.5 Domain Stok Persediaan (Inventory)

```sql
CREATE TYPE location_type AS ENUM ('internal', 'supplier', 'customer', 'inventory_loss', 'scrap');
CREATE TYPE picking_type AS ENUM ('incoming', 'outgoing', 'internal_transfer');
CREATE TYPE picking_status AS ENUM ('draft', 'waiting', 'ready', 'done', 'cancelled');

-- Lokasi Pergudangan
CREATE TABLE stock_locations (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    type location_type NOT NULL DEFAULT 'internal',
    parent_id BIGINT REFERENCES stock_locations(id) ON DELETE CASCADE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Dokumen Operasi Surat Jalan (Picking)
CREATE TABLE stock_pickings (
    id BIGSERIAL PRIMARY KEY,
    picking_number VARCHAR(50) UNIQUE NOT NULL, -- misal: 'WH/IN/00001'
    type picking_type NOT NULL,
    status picking_status NOT NULL DEFAULT 'draft',
    partner_id BIGINT REFERENCES partners(id) ON DELETE RESTRICT,
    purchase_order_id BIGINT REFERENCES purchase_orders(id) ON DELETE SET NULL,
    source_location_id BIGINT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
    dest_location_id BIGINT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
    scheduled_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    validated_date TIMESTAMPTZ,
    backorder_of_id BIGINT REFERENCES stock_pickings(id) ON DELETE SET NULL,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pickings_type_status ON stock_pickings(type, status);
CREATE INDEX idx_pickings_po ON stock_pickings(purchase_order_id);

-- Baris Perpindahan Fisik Barang
CREATE TABLE stock_moves (
    id BIGSERIAL PRIMARY KEY,
    picking_id BIGINT REFERENCES stock_pickings(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    source_location_id BIGINT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
    dest_location_id BIGINT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
    demand_quantity NUMERIC(12, 4) NOT NULL,
    done_quantity NUMERIC(12, 4) NOT NULL DEFAULT 0.0000,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_stock_moves_picking ON stock_moves(picking_id);
CREATE INDEX idx_stock_moves_product ON stock_moves(product_id);

-- Snapshot Saldo Stok Saat Ini (Quants)
CREATE TABLE stock_quants (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    location_id BIGINT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
    quantity_on_hand NUMERIC(12, 4) NOT NULL DEFAULT 0.0000,
    quantity_reserved NUMERIC(12, 4) NOT NULL DEFAULT 0.0000,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_product_location UNIQUE (product_id, location_id)
);

CREATE INDEX idx_stock_quants_lookup ON stock_quants(product_id, location_id);
```

### 3.6 Domain Faktur & Penagihan (Invoicing & Billing)

```sql
CREATE TYPE invoice_type AS ENUM ('customer_invoice', 'customer_credit_note', 'vendor_bill', 'vendor_refund');
CREATE TYPE invoice_status AS ENUM ('draft', 'posted', 'cancelled');
CREATE TYPE payment_status AS ENUM ('not_paid', 'partial', 'paid');

CREATE TABLE invoices (
    id BIGSERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) UNIQUE NOT NULL, -- misal: 'INV/2026/00001'
    type invoice_type NOT NULL,
    partner_id BIGINT NOT NULL REFERENCES partners(id) ON DELETE RESTRICT,
    purchase_order_id BIGINT REFERENCES purchase_orders(id) ON DELETE SET NULL,
    invoice_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status invoice_status NOT NULL DEFAULT 'draft',
    payment_status payment_status NOT NULL DEFAULT 'not_paid',
    amount_untaxed NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_tax NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_total NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_paid NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_due NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoices_type_status ON invoices(type, status);
CREATE INDEX idx_invoices_partner ON invoices(partner_id);

CREATE TABLE invoice_lines (
    id BIGSERIAL PRIMARY KEY,
    invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products(id) ON DELETE RESTRICT,
    description TEXT NOT NULL,
    quantity NUMERIC(12, 4) NOT NULL DEFAULT 1.0000,
    unit_price NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    tax_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    subtotal NUMERIC(16, 2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_invoice_lines_invoice ON invoice_lines(invoice_id);

-- Registrasi Pembayaran Kas / Bank
CREATE TABLE payments (
    id BIGSERIAL PRIMARY KEY,
    payment_number VARCHAR(50) UNIQUE NOT NULL, -- misal: 'PAY/2026/0001'
    invoice_id BIGINT NOT NULL REFERENCES invoices(id) ON DELETE RESTRICT,
    payment_date DATE NOT NULL,
    payment_method VARCHAR(50) NOT NULL, -- 'cash', 'bank_transfer', 'credit_card', 'qris'
    amount NUMERIC(16, 2) NOT NULL,
    reference VARCHAR(100),
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_payments_invoice ON payments(invoice_id);
```

### 3.7 Domain Point of Sale (POS)

```sql
CREATE TYPE session_status AS ENUM ('opening_control', 'opened', 'closing_control', 'closed');

-- Konfigurasi Terminal Mesin Kasir
CREATE TABLE pos_configs (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL, -- misal: 'Kasir Lantai 1'
    stock_location_id BIGINT NOT NULL REFERENCES stock_locations(id) ON DELETE RESTRICT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sesi Giliran Kerja Kasir (Shift)
CREATE TABLE pos_sessions (
    id BIGSERIAL PRIMARY KEY,
    config_id BIGINT NOT NULL REFERENCES pos_configs(id) ON DELETE RESTRICT,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    status session_status NOT NULL DEFAULT 'opening_control',
    opened_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,
    opening_cash NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    closing_cash_counted NUMERIC(16, 2),
    closing_cash_expected NUMERIC(16, 2),
    cash_difference NUMERIC(16, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pos_sessions_config ON pos_sessions(config_id, status);

-- Transaksi Belanja Kasir
CREATE TABLE pos_orders (
    id BIGSERIAL PRIMARY KEY,
    order_number VARCHAR(100) UNIQUE NOT NULL, -- misal: 'POS/001/20261001-0001'
    session_id BIGINT NOT NULL REFERENCES pos_sessions(id) ON DELETE RESTRICT,
    partner_id BIGINT REFERENCES partners(id) ON DELETE SET NULL,
    order_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    amount_untaxed NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_tax NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_total NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_paid NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    amount_change NUMERIC(16, 2) NOT NULL DEFAULT 0.00,
    is_offline_sync BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pos_orders_session ON pos_orders(session_id);
CREATE INDEX idx_pos_orders_date ON pos_orders(order_date);

CREATE TABLE pos_order_lines (
    id BIGSERIAL PRIMARY KEY,
    pos_order_id BIGINT NOT NULL REFERENCES pos_orders(id) ON DELETE CASCADE,
    product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
    quantity NUMERIC(12, 4) NOT NULL DEFAULT 1.0000,
    unit_price NUMERIC(16, 2) NOT NULL,
    discount_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    tax_percentage NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    subtotal NUMERIC(16, 2) NOT NULL
);

CREATE INDEX idx_pos_order_lines_order ON pos_order_lines(pos_order_id);

CREATE TABLE pos_order_payments (
    id BIGSERIAL PRIMARY KEY,
    pos_order_id BIGINT NOT NULL REFERENCES pos_orders(id) ON DELETE CASCADE,
    payment_method VARCHAR(50) NOT NULL, -- 'cash', 'card', 'qris'
    amount NUMERIC(16, 2) NOT NULL,
    payment_date TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_pos_order_payments_order ON pos_order_payments(pos_order_id);
```

### 3.8 Domain Karyawan & Organisasi (Employees)

```sql
CREATE TABLE departments (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    parent_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    manager_id BIGINT, -- Di-alter kemudian merujuk ke employees
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE employees (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
    department_id BIGINT REFERENCES departments(id) ON DELETE SET NULL,
    parent_id BIGINT REFERENCES employees(id) ON DELETE SET NULL, -- Manajer langsung
    job_title VARCHAR(100) NOT NULL,
    work_email VARCHAR(255),
    work_phone VARCHAR(50),
    pin_code VARCHAR(10), -- PIN 4 digit untuk login cepat di POS
    identification_number VARCHAR(100), -- No KTP / Paspor
    bank_account_number VARCHAR(100),
    bank_name VARCHAR(100),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(50),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pasang referensi manajer departemen
ALTER TABLE departments ADD CONSTRAINT fk_dept_manager FOREIGN KEY (manager_id) REFERENCES employees(id) ON DELETE SET NULL;

CREATE INDEX idx_employees_department ON employees(department_id);
CREATE INDEX idx_employees_parent ON employees(parent_id);
CREATE INDEX idx_employees_user ON employees(user_id);
```

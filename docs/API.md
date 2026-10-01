# Spesifikasi Antarmuka Pemrograman Aplikasi (RESTful API Specification)

Dokumen ini mendefinisikan kontrak API modern berbasis arsitektur RESTful JSON untuk sistem baru. Seluruh endpoint menggunakan standar HTTP, kode status semantik, serta format payload terstruktur yang konsisten.

---

## 1. Konvensi Global API

- **Base URL**: `https://api.domain.com/v1`
- **Format Payload**: `application/json` pada request dan response body.
- **Otentikasi**: Header HTTP standar: `Authorization: Bearer <JWT_ACCESS_TOKEN>`.
- **Standar Format Response (Envelope)**:
  - **Berhasil (Success)**:
    ```json
    {
      "success": true,
      "data": {},
      "meta": {
        "page": 1,
        "limit": 20,
        "total_records": 142,
        "total_pages": 8
      }
    }
    ```
  - **Gagal (Error)**:
    ```json
    {
      "success": false,
      "error": {
        "code": "VALIDATION_ERROR",
        "message": "Data yang dikirim tidak memenuhi kriteria validasi bisnis.",
        "details": [
          {
            "field": "vat_number",
            "message": "Format NPWP harus terdiri dari 16 digit angka."
          }
        ]
      }
    }
    ```
- **Kode Status HTTP Standar**:
  - `200 OK`: Permintaan berhasil dan data dikembalikan.
  - `201 Created`: Rekaman baru berhasil dibuat.
  - `400 Bad Request`: Parameter atau payload tidak valid.
  - `401 Unauthorized`: Token otentikasi tidak ada atau kedaluwarsa.
  - `403 Forbidden`: Pengguna tidak memiliki hak akses (role) untuk aksi ini.
  - `404 Not Found`: Sumber daya (resource) tidak ditemukan.
  - `409 Conflict`: Benturan data (misal: duplikasi SKU/barcode, atau race condition stok).
  - `422 Unprocessable Entity`: Kegagalan aturan logika bisnis (misal: 3-way match gagal).
  - `500 Internal Server Error`: Galat tak terduga pada server.

---

## 2. Katalog Endpoint Terperinci

### 2.1 Domain Otentikasi (`/auth`)

| Metode | Endpoint | Deskripsi | Hak Akses |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Login pengguna, menerima email dan password, mengembalikan token JWT. | Public |
| `POST` | `/auth/refresh` | Memperbarui access token menggunakan refresh token. | Public |
| `POST` | `/auth/logout` | Mencabut sesi dan memasukkan token ke daftar blacklist. | Authenticated |
| `GET` | `/auth/me` | Mengambil data profil dan daftar permissions pengguna yang sedang login. | Authenticated |

#### Contoh Payload `POST /auth/login`
```json
{
  "email": "kasir@perusahaan.com",
  "password": "PasswordAman123!"
}
```
**Response 200 OK**:
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOi...",
    "refresh_token": "def502...",
    "expires_in": 3600,
    "user": {
      "id": 4,
      "name": "Budi Santoso",
      "email": "kasir@perusahaan.com",
      "role": "cashier"
    }
  }
}
```

---

### 2.2 Domain Kontak (`/partners`)

| Metode | Endpoint | Deskripsi | Parameter Kueri Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/partners` | Mendapatkan daftar rekanan (customer/vendor). | `page`, `limit`, `search`, `type`, `is_customer`, `is_vendor` |
| `POST` | `/partners` | Membuat rekanan baru. | - |
| `GET` | `/partners/:id` | Mengambil rincian lengkap rekanan beserta rekening bank. | - |
| `PUT` | `/partners/:id` | Memperbarui data profil rekanan. | - |
| `DELETE`| `/partners/:id` | Menghapus rekanan (hanya jika belum memiliki riwayat transaksi). | - |
| `GET` | `/partners/:id/statement` | Mengambil ringkasan saldo piutang/hutang rekanan. | - |

#### Contoh Payload `POST /partners`
```json
{
  "type": "company",
  "name": "PT Maju Logistik Indonesia",
  "street": "Jl. Sudirman Kav 25",
  "city": "Jakarta Pusat",
  "postal_code": "10220",
  "country_code": "ID",
  "email": "billing@majulogistik.com",
  "phone": "021-5551234",
  "vat_number": "01.234.567.8-012.000",
  "is_customer": false,
  "is_vendor": true,
  "payment_terms_days": 30
}
```

---

### 2.3 Domain Katalog Produk (`/products`)

| Metode | Endpoint | Deskripsi | Parameter Kueri Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/products` | Mengambil katalog master produk. | `page`, `limit`, `search`, `category_id`, `available_in_pos` |
| `POST` | `/products` | Menambahkan master produk baru. | - |
| `GET` | `/products/:id` | Detail produk beserta ketersediaan stok fisik per lokasi. | - |
| `PUT` | `/products/:id` | Mengedit spesifikasi, harga, atau kategori produk. | - |
| `GET` | `/products/barcode/:code` | Pencarian instan produk berdasarkan barcode scanner. | - |

---

### 2.4 Domain Pembelian (`/purchase-orders`)

| Metode | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/purchase-orders` | Mengambil daftar RFQ dan PO dengan filter status. |
| `POST` | `/purchase-orders` | Membuat draf RFQ baru beserta baris item barang. |
| `GET` | `/purchase-orders/:id` | Mengambil detail lengkap dokumen PO beserta status pengiriman. |
| `PUT` | `/purchase-orders/:id` | Memperbarui draf RFQ sebelum dikonfirmasi. |
| `POST` | `/purchase-orders/:id/confirm` | Mengonfirmasi RFQ menjadi PO resmi dan memicu dokumen penerimaan gudang. |
| `POST` | `/purchase-orders/:id/cancel` | Membatalkan dokumen pemesanan. |
| `POST` | `/purchase-orders/:id/create-bill` | Membuat tagihan vendor secara otomatis berdasarkan barang yang telah diterima. |

#### Contoh Payload `POST /purchase-orders`
```json
{
  "partner_id": 12,
  "order_date": "2026-10-01T10:00:00Z",
  "expected_arrival": "2026-10-05T17:00:00Z",
  "notes": "Pengiriman harap menyertakan sertifikat COA.",
  "lines": [
    {
      "product_id": 45,
      "quantity_ordered": 100,
      "unit_price": 50000.00,
      "tax_percentage": 11.00
    },
    {
      "product_id": 48,
      "quantity_ordered": 20,
      "unit_price": 120000.00,
      "tax_percentage": 11.00
    }
  ]
}
```

---

### 2.5 Domain Pergudangan & Stok (`/inventory`)

| Metode | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/inventory/pickings` | Daftar dokumen mutasi barang (Penerimaan, Pengiriman, Internal). |
| `GET` | `/inventory/pickings/:id` | Rincian dokumen surat jalan beserta baris mutasi barang. |
| `POST` | `/inventory/pickings/:id/validate` | Validasi penyelesaian fisik pergerakan barang (memotong/menambah stok). |
| `GET` | `/inventory/stock-levels` | Mengambil daftar saldo stok fisik produk per lokasi gudang (*Quants*). |
| `POST` | `/inventory/adjustments` | Eksekusi hasil hitung fisik stock opname untuk penyesuaian selisih. |
| `POST` | `/inventory/scrap` | Memusnahkan barang rusak langsung ke lokasi pembuangan. |

#### Contoh Payload `POST /inventory/pickings/:id/validate`
```json
{
  "lines": [
    {
      "move_id": 88,
      "done_quantity": 100.00
    },
    {
      "move_id": 89,
      "done_quantity": 15.00
    }
  ],
  "create_backorder": true
}
```

---

### 2.6 Domain Penagihan & Faktur (`/invoices`)

| Metode | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/invoices` | Daftar faktur penjualan dan tagihan pembelian. |
| `POST` | `/invoices` | Membuat draf faktur atau draf tagihan baru. |
| `GET` | `/invoices/:id` | Mengambil rincian faktur beserta riwayat pembayarannya. |
| `POST` | `/invoices/:id/post` | Memvalidasi draf faktur menjadi resmi dan memposting ke buku besar. |
| `POST` | `/invoices/:id/payments` | Mendaftarkan pembayaran (kas/bank) terhadap faktur tersebut. |
| `POST` | `/invoices/:id/credit-note` | Menerbitkan nota retur (Credit Note) pembalik faktur. |

#### Contoh Payload `POST /invoices/:id/payments`
```json
{
  "payment_date": "2026-10-01",
  "payment_method": "bank_transfer",
  "amount": 2500000.00,
  "reference": "BCA-TRF-9812401"
}
```

---

### 2.7 Domain Point of Sale (`/pos`)

| Metode | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/pos/configs` | Daftar konfigurasi terminal mesin kasir yang tersedia. |
| `POST` | `/pos/sessions/open` | Membuka sesi kasir baru dan mencatat saldo uang modal awal. |
| `POST` | `/pos/sessions/:id/cash-control` | Mencatat transaksi kas masuk (*Cash In*) atau kas keluar (*Cash Out*). |
| `POST` | `/pos/sessions/:id/close` | Menutup sesi kasir, input hitungan kas fisik, komparasi selisih. |
| `GET` | `/pos/catalog` | Mengunduh paket katalog data lengkap untuk inisialisasi offline kasir. |
| `POST` | `/pos/orders` | Mengirimkan satu atau beberapa transaksi penjualan kasir (batch sync). |

#### Contoh Payload `POST /pos/orders` (Mendukung Batch Transaksi)
```json
{
  "orders": [
    {
      "order_number": "POS/01/20261001-0001",
      "session_id": 5,
      "partner_id": null,
      "order_date": "2026-10-01T11:24:10Z",
      "is_offline_sync": false,
      "lines": [
        {
          "product_id": 102,
          "quantity": 2,
          "unit_price": 25000.00,
          "discount_percentage": 0.00,
          "tax_percentage": 11.00
        },
        {
          "product_id": 105,
          "quantity": 1,
          "unit_price": 45000.00,
          "discount_percentage": 10.00,
          "tax_percentage": 11.00
        }
      ],
      "payments": [
        {
          "payment_method": "cash",
          "amount": 100000.00
        }
      ],
      "amount_change": 9450.00
    }
  ]
}
```

---

### 2.8 Domain Karyawan (`/employees`)

| Metode | Endpoint | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/employees` | Mengambil direktori profil pegawai (publik). |
| `POST` | `/employees` | Mendaftarkan karyawan baru (Hak akses HR). |
| `GET` | `/employees/:id` | Rincian data personal karyawan (terisolasi hak akses). |
| `GET` | `/employees/org-chart` | Struktur data pohon hierarki organisasi perusahaan. |
| `POST` | `/employees/verify-pin` | Verifikasi 4-digit PIN karyawan saat membuka terminal POS. |

---

### 2.9 Domain Dashboard (`/dashboard`)

| Metode | Endpoint | Deskripsi | Parameter Kueri Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/kpis` | Mengambil data kartu metrik agregasi ringkas. | `period`, `start_date`, `end_date`, `branch_id` |
| `GET` | `/dashboard/sales-chart` | Mengambil agregasi omzet penjualan per rentang waktu. | `interval` (`day`, `week`, `month`) |
| `GET` | `/dashboard/top-products`| Mengambil daftar 10 produk dengan kuantitas & omzet tertinggi. | `limit`, `period` |
| `GET` | `/dashboard/inventory-health`| Mengambil data stok kritis dan nilai valuasi gudang. | - |

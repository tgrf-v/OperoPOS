# Ringkasan Perubahan Kode — Worker M2 (R2)

**Modul**: Reports (`ReportsModule.tsx`) & Contacts (`ContactFormView.tsx`)  
**Commit Hash**: `d6a4667c9f25197d093a7486d865d27e53e75622`  
**Pesan Commit**: `feat(reports,contacts): add aged payables overdue column, 50/50 chart, and dynamic contact history`  

---

## 1. `src/components/modules/reports/ReportsModule.tsx`

### A. Penyisipan Kolom Lewat 16-30 Hari pada Laporan Umur Hutang PBF
- **Lokasi**: Array kolom tabel `vendorSummaryColumns` (disisipkan di antara kolom `overdue1to15` dan `overdueOver30`).
- **Implementasi**:
  - `accessorKey`: `"overdue16to30"`
  - `header`: `() => <div className="text-right">Lewat 16-30 Hari</div>` (rata kanan).
  - `cell`: Menampilkan nilai yang diformat dengan `formatRupiah`, rata kanan (`text-right`), dengan gaya kondisional:
    - Nilai > 0: `text-amber-700 font-semibold`
    - Nilai = 0: `text-muted-foreground`
  - Selaras 100% dengan data kalkulasi di memori dan header ekspor CSV `handleExportAgedPayables`.

### B. Integrasi Komponen Visual Split 50/50 Chart
- **Lokasi**: Tab Laporan P&L / Analisis (`activeTab === "pnl"`), tepat di antara 4 KPI scorecards dan tabel breakdown kategori obat.
- **Implementasi Data & Logika**:
  - `filteredTrx`: Transaksi kasir terfilter berdasarkan periode aktif (`periodFilter`: today, 7d, 14d, 30d, 90d, 180d, year).
  - `monthlyOrders`: Agregat volume transaksi kasir 6 bulan terakhir (5 bulan lalu hingga bulan berjalan).
  - `totalOrders6Months`: Total order selama 6 bulan terakhir.
  - `paymentMethods`: Segmentasi rasio omzet metode pembayaran tunai (cash) vs non-tunai (EDC/QRIS/transfer).
- **Implementasi Visual**:
  - Wadah kartu: `<Card className="border-border overflow-hidden bg-card">` dengan grid `grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border/60`.
  - **Sisi Kiri (50%)**: Vertical Bar Chart SVG 6 bulan.
    - Bulan berjalan: Diberi pembeda warna emerald solid (`#059669`), garis putus-putus (*dashed border* `strokeDasharray="4,3"`), serta teks label `(Bulan Berjalan)` tepat di atas nilai bar.
    - Bulan lampau: Menggunakan warna solid `fill="#334155"` (slate-700).
  - **Sisi Kanan (50%)**: Donut Chart SVG Metode Pembayaran.
    - Diameter besar proporsional (`r="78"`, `strokeWidth="20"`).
    - Metrik tengah lubang donut: Total Omzet diformat ringkas (`Rp XX Jt`) dan label "Total Omzet".
    - Sub-legend ringkas di bawah donut menampilkan titik warna solid, nama metode, nominal, dan persentase share.
  - 100% patuh aturan AGENTS.md: 0 gradasi (warna solid), 0 emoji, bebas container box abu-abu, judul bersih tanpa deskripsi/subtitle.

---

## 2. `src/components/modules/contacts/ContactFormView.tsx`

### A. Smart Buttons Dinamis Terhubung ke Data Riil
- **Lokasi**: Smart Buttons group toolbar kanan atas (Peluang, Penjualan, Ditagih, Rekanan).
- **Implementasi Logika**:
  - State: `contactPOs` (`PurchaseOrder[]`) dan `contactInvoices` (`Invoice[]`).
  - Effect: Memuat data secara asinkron dari `purchasesService.getPurchaseOrders()` (dengan pengecekan `getOrders` fallback) dan `invoicingService.getInvoices()`, difilter secara akurat berdasarkan `vendorId === contact.id` atau kecocokan nama rekanan.
  - Nilai Metrik Riil:
    - **Peluang**: Dihitung dari PO berstatus `draft` atau `sent` milik mitra ini (`opportunityCount`).
    - **Penjualan**: Dihitung dari PO terkonfirmasi / disetujui APJ / selesai milik mitra ini (`salesCount`).
    - **Ditagih**: Dihitung dari agregat faktur tagihan mitra `contactInvoices` (atau PO yang berstatus `billed`/`partial`), diformat dengan `formatRupiah(billedAmount)`.
    - **Rekanan**: Dihitung dari mitra terkait dalam satu grup / kota pada `allContacts` (`relatedCount`).

### B. Tabel Riwayat Transaksi PO pada Tab `sales_purchase`
- **Lokasi**: Di bawah bagian ketentuan pembayaran pada tab `sales_purchase`.
- **Implementasi**:
  - Judul section: `Riwayat Pesanan Pembelian (PO)` dengan badge jumlah dokumen PO.
  - Empty state: Menampilkan kotak ringkas dengan pesan teks eksak:  
    `"Belum ada riwayat pesanan pembelian (PO) terdaftar untuk mitra ini."`
  - Tabel Transaksi: Render tabel ringkas dengan kolom:
    1. **Nomor PO**: Kode dokumen PO monospace font tebal (`po.orderNumber`).
    2. **Tanggal**: Tanggal pemesanan (`po.orderDate`).
    3. **Total**: Total nominal PO diformat mata uang Rupiah rata kanan (`formatRupiah(po.totalAmount)`).
    4. **Status Barang**: `StatusBadge` (Diterima / Parsial / Pending).
    5. **Status Tagihan**: `StatusBadge` (Ditagih / Parsial / Belum Ditagih).

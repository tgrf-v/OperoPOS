# Laporan Survey Teknis R1 & R2: Eliminasi Residu PIN Kasir & Penyempurnaan Logika Bisnis

**Tanggal Survey**: 14 Oktober 2026  
**Investigator**: Survey Explorer 1  
**Repositori**: OperoPOS Apotek (`d:\laragon\www\PosApotek`)  
**Mode**: Strict Read-Only Investigation  

---

## 1. Eksekutif Ringkasan

Berdasarkan hasil investigasi komprehensif terhadap basis kode `src/`, ditemukan rincian titik implementasi eksak untuk pemenuhan **Requirement R1** (Eliminasi Total Residu PIN Kasir) dan **Requirement R2** (Penyempurnaan Logika Bisnis & Kelengkapan Modul).

| Requirement | Komponen / File | Status Awal | Tindakan Perbaikan Terverifikasi |
|---|---|---|---|
| **R1.1** | `EmployeeFormPage.tsx` | Celah kosong (baris 509-511) di dalam grid 3-kolom | Ubah grid dari 3 kolom ke 2 kolom, hapus baris kosong |
| **R1.2** | `EmployeesModule.tsx` | Residu properti `pin` di template CSV, import parser, & payload | Hapus seluruh referensi `pin` pada impor/ekspor CSV & service calls |
| **R1.3** | Global `src/` Codebase | Residu tipe `pin` di `mockData.ts`, `authService.ts`, `employeesService.ts`, `ModulesOverviewSection.tsx` | Hapus properti `pin` dari tipe dan service layer |
| **R2.A** | `ReportsModule.tsx` | Kolom `overdue16to30` terhitung di memori & diekspor ke CSV, tetapi hilang dari tabel layar | Sisipkan kolom `Lewat 16-30 Hari` pada `vendorSummaryColumns` |
| **R2.B** | `ContactFormView.tsx` | Smart buttons bernilai statis hardcoded; tab `sales_purchase` tanpa riwayat transaksi | Hubungkan ke `purchasesService` & `invoicingService`; render tabel riwayat PO |
| **R2.C** | `ReportsModule.tsx` | Ketiadaan komponen visual grafik 50/50 di modul laporan | Integrasikan Split 50/50 Card (bar chart 6 bulan + donut chart) di tab P&L / analisis |

---

## 2. Requirement R1: Eliminasi Total Residu Fitur PIN Kasir

### 2.1. Investigasi `src/components/modules/employees/EmployeeFormPage.tsx`
- **Lokasi Kode**: Baris 478 – 528 (Tab `security-pos`).
- **Observasi Eksak**:
  ```tsx
  478:           <TabsContent value="security-pos" className="pt-6 space-y-6">
  479:             <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
  480:               <div className="space-y-1.5">
  ...                  {/* Slot 1: Peran & Hak Akses Akun */}
  508:               </div>
  509: 
  510: 
  511: 
  512:               <div className="space-y-1.5">
  ...                  {/* Slot 3: Status Staf / Keaktifan Akun */}
  527:               </div>
  528:             </div>
  ```
- **Analisis Masalah**:
  Container menggunakan kelas `grid grid-cols-1 md:grid-cols-3 gap-5` (tata letak 3 kolom), namun hanya berisi 2 elemen (Peran & Status). Di antara kedua elemen tersebut terdapat 3 baris kosong (baris 509–511) yang merupakan residu slot input PIN kasir yang telah dihapus sebelumnya. Akibatnya, pada tampilan desktop terdapat ruang kosong canggung di kolom tengah.
- **Instruksi Perbaikan Eksak**:
  1. Ubah kelas kontainer baris 478 dari:
     ```tsx
     <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
     ```
     menjadi:
     ```tsx
     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
     ```
  2. Hapus baris kosong 509–511 sepenuhnya.
  3. Pastikan tidak ada state variable, props, atau payload PIN di `EmployeeFormPage.tsx` (telah diverifikasi: state dan `handleSave` di baris 168-191 sudah bersih dari `pin`).
  4. *Catatan Aksesibilitas & Microcopy*: Tombol Simpan di baris 214 menggunakan teks "Simpan Staf". Di baris 4, impor `Save` dapat dipertahankan atau dibersihkan sesuai aturan microcopy.

---

### 2.2. Investigasi `src/components/modules/employees/EmployeesModule.tsx`
- **Observasi Residu PIN**:
  1. **Unduh Template CSV Karyawan** (Baris 139):
     ```ts
     138:         { key: "phone", label: "Telepon", sample: "081234567890" },
     139:         { key: "pin", label: "PIN Kasir", sample: "1234" },
     140:         { key: "status", label: "Status", sample: "active", description: "active / on_leave / inactive" },
     ```
     -> Residu header `pin` pada template CSV.
  2. **Parsing Impor CSV Karyawan** (Baris 166):
     ```ts
     166:       const pin = (row["PIN Kasir"] || row["PIN"] || row["pin"] || "").trim()
     ```
     -> Residu variabel pembaca baris CSV.
  3. **Konstruksi Item Impor** (Baris 191):
     ```ts
     191:         pin: pin || undefined,
     ```
     -> Residu properti `pin` dalam `newItems.push(...)`.
  4. **Payload Perbaruan Karyawan** (Baris 251):
     ```ts
     250:         status: employeeData.status,
     251:         pin: employeeData.pin,
     252:       })
     ```
     -> Residu properti `pin` yang dikirim ke `employeesService.updateEmployee`.
  5. **Sinkronisasi Sesi Pengguna Aktif** (Baris 274):
     ```ts
     274:           pin: employeeData.pin,
     ```
     -> Residu properti `pin` saat memperbarui demo/active user di `loginAsDemoUser`.
  6. **Payload Pembuatan Karyawan Baru** (Baris 287):
     ```ts
     287:         pin: employeeData.pin,
     ```
     -> Residu properti `pin` saat memanggil `employeesService.createEmployee`.
- **Status Tabel & Ekspor CSV**:
  - Kolom tabel `columns` (baris 314–459) **sudah bersih** (0 kolom PIN).
  - Fungsi `handleBulkExport` (baris 76–91) dan `handleExportAllEmployees` (baris 94–125) **sudah bersih** (0 header PIN).
- **Instruksi Perbaikan Eksak**:
  - Hapus baris 139 pada `handleDownloadTemplate`.
  - Hapus baris 166 dan baris 191 pada `handleImportEmployees`.
  - Hapus baris 251, 274, dan 287 pada `handleSaveEmployee`.

---

### 2.3. Investigasi Residu PIN di Seluruh Codebase `src/`
Ditemukan residu tipe data dan service layer terkait PIN di file-file berikut:

1. **`src/data/mockData.ts`**:
   - Baris 120: `pin?: string` pada `export interface Employee`.
   - *Tindakan*: Hapus baris 120.

2. **`src/services/employeesService.ts`**:
   - Baris 34: `pin: row.kode_pin_kasir || undefined,`
   - Baris 52: `kode_pin_kasir: employee.pin || null,`
   - Baris 78: `pin: data.kode_pin_kasir || undefined,`
   - Baris 93: `kode_pin_kasir: emp.pin || null,`
   - Baris 122: `if (employee.pin !== undefined) payload.kode_pin_kasir = employee.pin || null`
   - Baris 140–159: Fungsi `async updatePin(...)` yang sudah tidak relevan.
   - *Tindakan*: Hapus baris 34, 52, 78, 93, 122, dan hapus/deprecate metode `updatePin`.

3. **`src/services/authService.ts`**:
   - Baris 11: `pin?: string` pada `export interface AuthUser`.
   - Baris 82: `pin: emp.pin || undefined,`
   - Baris 94 & 127: Komentar referensi PIN kasir.
   - *Tindakan*: Hapus baris 11 dan 82, bersihkan komentar.

4. **`src/components/design-system/ModulesOverviewSection.tsx`**:
   - Baris 55: `description: "Profil staf, bagan organisasi, privasi data, dan autentikasi PIN kasir.",`
   - *Tindakan*: Ganti menjadi `description: "Profil staf, bagan organisasi, privasi data, dan otorisasi hak akses peran.",`

5. **`src/types/database.types.ts`**:
   - Baris 363, 377, 391 memuat `kode_pin_kasir?: string | null`. Kolom ini merupakan tipe schema Supabase backend, dibiarkan opsional agar query database backward-compatible.

---

## 3. Requirement R2: Penyempurnaan Logika Bisnis & Kelengkapan Modul

### 3.1. Laporan Umur Hutang PBF (`src/components/modules/reports/ReportsModule.tsx`)
- **Lokasi Kode**: Baris 320 – 436.
- **Observasi Eksak**:
  - Pada baris 327 dan baris 343, kalkulasi penuaan hutang 16–30 hari sudah berjalan akurat:
    ```ts
    327:           overdue16to30: 0,
    ...
    343:         else if (diffDays >= -30) rec.overdue16to30 += rem
    ```
  - Pada baris 430, ekspor CSV sudah menyertakan kolom ini:
    ```ts
    430:         { key: "overdue16to30", label: "Lewat 16-30 Hari" },
    ```
  - Namun, pada definisi tabel layar `vendorSummaryColumns` (baris 351–420):
    - Baris 373: `notDue` ("Belum Tempo", size 150)
    - Baris 383: `overdue1to15` ("Lewat 1-15 Hari", size 150)
    - **Celah**: Kolom `overdue16to30` TIDAK ADA di antara baris 395 dan 396.
    - Baris 397: Langsung melompat ke `overdueOver30` ("Lewat >30 Hari", size 150).
- **Instruksi Perbaikan Eksak**:
  Sisipkan blok kolom berikut tepat di antara baris 395 dan 396:
  ```tsx
    {
      accessorKey: "overdue16to30",
      header: "Lewat 16-30 Hari",
      size: 150,
      cell: ({ row }) => (
        <span
          className={`font-mono text-xs ${
            row.original.overdue16to30 > 0 ? "text-amber-700 font-semibold" : "text-muted-foreground"
          }`}
        >
          {formatRupiah(row.original.overdue16to30)}
        </span>
      ),
    },
  ```
  *Karakteristik Visual*:
  - Header: `"Lewat 16-30 Hari"`
  - Nilai > 0: Menggunakan `text-amber-700 font-semibold` (peringatan tingkat lanjut sebelum `text-destructive font-bold` pada >30 hari).
  - Nilai 0: Menggunakan `text-muted-foreground`.
  - Format mata uang: `formatRupiah(row.original.overdue16to30)`.

---

### 3.2. Formulir Kontak Odoo (`src/components/modules/contacts/ContactFormView.tsx`)

#### A. Smart Buttons Dinamis (Baris 186–222)
- **Kondisi Awal**:
  - `Peluang`: Hardcoded `0`
  - `Sales`: Hardcoded `0`
  - `Ditagih`: Hardcoded `Rp 0`
  - `Karyawan`: Hardcoded `1`
- **Solusi Integrasi Dinamis**:
  1. Impor `purchasesService` dan `invoicingService` dari `@/services`.
  2. Tambahkan state untuk relasi data kontak:
     ```tsx
     const [contactPOs, setContactPOs] = React.useState<PurchaseOrder[]>([])
     const [contactInvoices, setContactInvoices] = React.useState<Invoice[]>([])
     const [isLoadingRelated, setIsLoadingRelated] = React.useState(false)
     ```
  3. Load data riil via `React.useEffect`:
     ```tsx
     React.useEffect(() => {
       let isMounted = true
       async function loadRelatedData() {
         if (!contact) {
           setContactPOs([])
           setContactInvoices([])
           return
         }
         setIsLoadingRelated(true)
         try {
           const [allPos, allInvs] = await Promise.all([
             purchasesService.getPurchaseOrders(),
             invoicingService.getInvoices(),
           ])
           if (isMounted) {
             const matchedPOs = allPos.filter(
               (po) =>
                 po.vendorId === contact.id ||
                 po.vendorName.toLowerCase().trim() === contact.name.toLowerCase().trim()
             )
             const matchedInvs = allInvs.filter(
               (inv) =>
                 inv.partnerName.toLowerCase().trim() === contact.name.toLowerCase().trim()
             )
             setContactPOs(matchedPOs)
             setContactInvoices(matchedInvs)
           }
         } catch (err) {
           console.error("Gagal memuat relasi kontak:", err)
         } finally {
           if (isMounted) setIsLoadingRelated(false)
         }
       }
       loadRelatedData()
       return () => { isMounted = false }
     }, [contact])
     ```
  4. Perhitungan Nilai Metrik:
     - **Peluang (Opportunities / Penawaran Draft)**:
       `contactPOs.filter((p) => p.status === "draft").length`
     - **Penjualan / Pembelian (Orders)**:
       `contactPOs.length`
     - **Ditagih (Billed Amount)**:
       Jumlah total tagihan faktur: `contactInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0)`. Jika belum ada faktur vendor terpisah, ambil agregat nominal PO yang berstatus disetujui/selesai. Format dengan `formatRupiah(...)`.
     - **Rekanan / Karyawan (Related Contacts)**:
       Jumlah rekanan dengan nama perusahaan/domain yang sama dari `allContacts`, dengan nilai fallback minimal `1`.

#### B. Tabel Riwayat Transaksi PO pada Tab `sales_purchase` (Baris 518–535)
- **Kondisi Awal**:
  Hanya menampilkan dua buah field teks read-only untuk syarat pembayaran ("Pembayaran Segera / Tunai" dan "Net 30 Hari (Tempo)").
- **Solusi Desain & Integrasi**:
  Pertahankan kedua field ketentuan pembayaran di bagian atas, kemudian tambahkan tabel transaksi PO di bawahnya:
  ```tsx
  {activeTab === "sales_purchase" && (
    <div className="space-y-6 text-xs">
      {/* 1. Ketentuan Pembayaran Standar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="font-bold text-foreground">Penjualan (Sales)</div>
          <div className="space-y-1">
            <label className="text-muted-foreground">Syarat Pembayaran Penjualan</label>
            <Input value="Pembayaran Segera / Tunai" readOnly className="h-8.5 bg-card text-muted-foreground" />
          </div>
        </div>
        <div className="space-y-3">
          <div className="font-bold text-foreground">Pembelian (Purchasing)</div>
          <div className="space-y-1">
            <label className="text-muted-foreground">Syarat Pembayaran Vendor</label>
            <Input value="Net 30 Hari (Tempo)" readOnly className="h-8.5 bg-card text-muted-foreground" />
          </div>
        </div>
      </div>

      {/* 2. Tabel Riwayat Pesanan Pembelian (PO) Terkait */}
      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex items-center justify-between">
          <h4 className="font-bold text-xs text-foreground">
            Riwayat Pesanan Pembelian (PO)
          </h4>
          <span className="text-[11px] font-mono text-muted-foreground">
            {contactPOs.length} Dokumen PO
          </span>
        </div>

        {contactPOs.length === 0 ? (
          <div className="p-6 border border-dashed border-border rounded-lg text-center text-xs text-muted-foreground">
            Belum ada riwayat pesanan pembelian (PO) terdaftar untuk mitra {name || "ini"}.
          </div>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden bg-card">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                  <th className="py-2.5 px-3 text-left font-semibold">Nomor PO</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Tanggal Pesanan</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Status Persetujuan</th>
                  <th className="py-2.5 px-3 text-left font-semibold">Penerimaan Gudang</th>
                  <th className="py-2.5 px-3 text-right font-semibold">Total Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {contactPOs.map((po) => (
                  <tr key={po.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-semibold text-foreground">
                      {po.orderNumber}
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground">
                      {po.orderDate || "-"}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge
                        variant={
                          po.status === "apj_approved" || po.status === "po_confirmed"
                            ? "success"
                            : po.status === "draft"
                            ? "neutral"
                            : "warning"
                        }
                      >
                        {po.status === "draft"
                          ? "Draft"
                          : po.status === "sent"
                          ? "Dikirim"
                          : po.status === "apj_approved"
                          ? "Disetujui APJ"
                          : "Terkonfirmasi"}
                      </StatusBadge>
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge
                        variant={po.receiptStatus === "received" ? "success" : "neutral"}
                      >
                        {po.receiptStatus === "received"
                          ? "Diterima"
                          : po.receiptStatus === "partial"
                          ? "Parsial"
                          : "Pending"}
                      </StatusBadge>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                      {formatRupiah(po.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )}
  ```

---

### 3.3. Visual Grafik Modul Laporan (`src/components/modules/reports/ReportsModule.tsx`)

#### A. Analisis Acuan dari `DashboardPosReport.tsx`
Dalam `DashboardPosReport.tsx` (baris 520–747):
- Tata letak: `<div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border/60">`
- **Sisi Kiri (50%)**: Vertical Bar Chart SVG
  - Menampilkan 6 bulan terakhir dengan label bahasa Indonesia: `["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"]`.
  - Bulan berjalan (bulan ke-0):
    - `fill="#059669" stroke="#059669" strokeWidth="2" strokeDasharray="4,3"`
    - Label `(Bulan Berjalan)` di atas bar dengan warna `fill-emerald-600 dark:fill-emerald-400 font-mono font-bold text-[10px]`.
  - Bulan lampau:
    - `fill="#334155"` (slate-700 solid tanpa gradasi).
- **Sisi Kanan (50%)**: Large Donut Chart SVG
  - Donut berputar `-rotate-90` dengan `viewBox="0 0 220 220"`, `r="78"`, `strokeWidth="20"`.
  - Lingkaran latar belakang netral: `stroke="currentColor" className="text-muted/30"`.
  - Segmen pembayaran Tunai (Emerald `#059669`) dan Non-Tunai / QRIS / Kartu (Slate `#334155` / `#64748b`).
  - Metrik utama di lubang tengah donut: Total Omzet / POS (`text-xl sm:text-2xl font-bold font-mono`).
  - Sub-legend ringkas di bagian bawah menampilkan rincian nominal dan persentase share (%).

#### B. Solusi Integrasi Bersih ke `ReportsModule.tsx`
1. **Ketersediaan Data di `ReportsModule.tsx`**:
   `ReportsModule` sudah memuat `transactions` di baris 50 via `posService.getTransactions()`. Data transaksi ini adalah dataset riil yang sama persis dengan yang dikonsumsi oleh `DashboardPosReport`.
2. **Kalkulasi Memoized**:
   Tambahkan `monthlyOrders` (kalkulasi 6 bulan) dan `paymentMethodsData` (kalkulasi segmentasi metode bayar kas vs non-kas) di `ReportsModule.tsx`.
3. **Penempatan di Antarmuka**:
   Tempatkan Card Split 50/50 di Tab 1 (`activeTab === "pnl"`), tepat di bawah 4 Scorecards KPI (baris 856) dan tepat di atas Tabel Breakdown Kategori Obat (baris 858).
4. **Arsitektur Komponen Reusable (Sesuai AGENTS.md 2.D.2)**:
   Disarankan mengekstrak Card Split 50/50 menjadi komponen tersendiri di `src/components/common/SplitPerformanceChart.tsx` yang menerima props:
   - `monthlyData`: `{ month: string; orders: number; isCurrentMonth: boolean }[]`
   - `paymentSegments`: `{ name: string; amount: string; share: number; color: string; strokeDasharray: string; strokeDashoffset: number }[]`
   - `totalAmountDisplay`: `string`
   - `subtitle`: `string`
   Dengan demikian, komponen ini dapat dipakai bersama oleh `DashboardPosReport.tsx` dan `ReportsModule.tsx` tanpa duplikasi kode visual.

---

## 4. Rencana Kerja Implementasi & Urutan Eksekusi

Untuk implementer selanjutnya, berikut urutan eksekusi yang direkomendasikan:

1. **Langkah 1**: Perbaiki `src/components/modules/employees/EmployeeFormPage.tsx` (ubah grid menjadi 2-kolom, hapus baris kosong 509-511).
2. **Langkah 2**: Bersihkan residu PIN di `src/components/modules/employees/EmployeesModule.tsx` (template CSV, import parser, payload save).
3. **Langkah 3**: Bersihkan residu tipe data `pin` di `src/data/mockData.ts`, `src/services/employeesService.ts`, `src/services/authService.ts`, dan `src/components/design-system/ModulesOverviewSection.tsx`.
4. **Langkah 4**: Sisipkan kolom `overdue16to30` pada `vendorSummaryColumns` di `src/components/modules/reports/ReportsModule.tsx`.
5. **Langkah 5**: Integrasikan data dinamis Smart Buttons dan tabel riwayat PO pada `src/components/modules/contacts/ContactFormView.tsx`.
6. **Langkah 6**: Integrasikan komponen visual Split 50/50 Chart pada `src/components/modules/reports/ReportsModule.tsx` (tab P&L).
7. **Langkah 7**: Jalankan verifikasi TypeScript (`npx tsc -b --noEmit`) dan linting (`npm run lint`).
8. **Langkah 8**: Lakukan git commit granular per modul sesuai aturan AGENTS.md.

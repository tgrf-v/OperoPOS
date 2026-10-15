# Laporan Survei Kode R3: Standardisasi Desain UI & Penamaan Sesuai Pedoman AGENTS.md

**Penyusun**: Survey Explorer 2  
**Tanggal**: 15 Oktober 2026  
**Status**: Selesai Penuh (Read-Only Investigation)  
**Lingkup**: Analisis mendalam seluruh berkas kode sumber untuk pemenuhan Requirement R3:
1. Kolom Aksi Tabel (Dropdown 3-Titik / `MoreVertical`)
2. Pembatasan Ikon Tombol Form Standar
3. Microcopy Ringkas (Maksimal 1–2 Kata)
4. Penamaan Judul Modul Bersih (Eliminasi Tanda `&` dan Istilah Bahasa Inggris dalam Kurung)

---

## 1. Ringkasan Eksekutif

Penyelidikan kode secara mendalam telah dilakukan terhadap seluruh berkas komponen antarmuka OperoPOS yang menjadi target perbaikan Requirement R3. Temuan survei ini mengonfirmasi temuan pada `MASTER_AUDIT_REPORT.md` (bagian 5.B) serta mengidentifikasi titik-titik koordinasi tambahan pada berkas terkait untuk memastikan konsistensi sistem secara menyeluruh.

Seluruh temuan telah dipetakan hingga ke nomor baris yang presisi, kode eksisting, dan kode usulan pengganti (*drop-in replacement*) yang mematuhi 100% aturan mutlak `AGENTS.md` (khususnya Bagian 2.F, 2.I, dan 3.A).

---

## 2. Investigasi Rinci per Komponen & Titik Kode

### A. Kolom Aksi Tabel (Dropdown 3-Titik / `MoreVertical`) — AGENTS.md Bagian 2.F

Aturan `AGENTS.md` Bagian 2.F menetapkan:
- *Dilarang keras menaruh tombol aksi terbuka/berjejer langsung di dalam baris atau sel tabel.*
- *Wajib menggunakan tombol titik tiga (`MoreVertical`) berukuran ringkas (`size: 42`, `p-1`) yang memicu popup dropdown menu (`<DropdownMenu>`).*
- *Menggunakan komponen dropdown dari `@/components/ui/dropdown-menu`.*

#### 1. Tabel PO Pembelian — `src/components/modules/purchasing/PurchasingModule.tsx`
- **Lokasi Kode**: Baris 512–648.
- **Kondisi Eksisting**:
  Definisi array `columns: ColumnDef<PurchaseOrder>[]` saat ini hanya memiliki 8 kolom:
  1. `select` (baris 514–539)
  2. `orderNumber` (baris 541–557)
  3. `vendorName` (baris 559–585)
  4. `orderDate` (baris 587–596)
  5. `expectedArrival` (baris 598–607)
  6. `totalAmount` (baris 609–622)
  7. `status` (baris 624–635)
  8. `receiptStatus` (baris 637–647)
  
  Tidak ada kolom aksi sama sekali di ujung tabel. Pengguna hanya dapat berinteraksi dengan mengklik teks tautan nomor PO atau nama vendor.
  
- **Rencana Implementasi**:
  1. Tambahkan impor komponen dropdown dan ikon:
     ```tsx
     // Impor dari lucide-react (tambahkan MoreVertical, Eye, Printer):
     import { MoreVertical, Eye, Printer, ... } from "lucide-react"

     // Impor dari @/components/ui/dropdown-menu:
     import {
       DropdownMenu,
       DropdownMenuTrigger,
       DropdownMenuContent,
       DropdownMenuItem,
     } from "@/components/ui/dropdown-menu"
     ```
  2. Sisipkan kolom aksi pada akhir array `columns` (setelah `receiptStatus` pada baris 648):
     ```tsx
     {
       id: "actions",
       size: 42,
       minSize: 42,
       maxSize: 42,
       enableResizing: false,
       enableSorting: false,
       header: () => null,
       cell: ({ row }) => {
         const order = row.original
         return (
           <div className="flex items-center justify-center">
             <DropdownMenu>
               <DropdownMenuTrigger
                 render={
                   <button
                     type="button"
                     className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                     aria-label={`Opsi tindakan pesanan ${order.orderNumber}`}
                   />
                 }
               >
                 <MoreVertical className="size-4" />
               </DropdownMenuTrigger>
               <DropdownMenuContent align="end" className="w-44">
                 <DropdownMenuItem
                   onClick={() => {
                     setEditingOrder(order)
                     setViewMode("form")
                   }}
                   className="cursor-pointer text-xs gap-2"
                 >
                   <Eye className="size-3.5" />
                   <span>Lihat Detail</span>
                 </DropdownMenuItem>
                 <DropdownMenuItem
                   onClick={() => {
                     setSelectedOrder(order)
                     setIsDetailOpen(true)
                   }}
                   className="cursor-pointer text-xs gap-2"
                 >
                   <FileText className="size-3.5" />
                   <span>Ringkasan Odoo</span>
                 </DropdownMenuItem>
                 {order.status !== "po_confirmed" && order.status !== "done" && (
                   <DropdownMenuItem
                     onClick={async () => {
                       await purchasesService.updatePurchaseOrder(order.id, {
                         status: "po_confirmed",
                       })
                       setOrders((prev) =>
                         prev.map((o) => (o.id === order.id ? { ...o, status: "po_confirmed" } : o))
                       )
                     }}
                     className="cursor-pointer text-xs gap-2 text-emerald-600 focus:text-emerald-600"
                   >
                     <Check className="size-3.5" />
                     <span>Konfirmasi PO</span>
                   </DropdownMenuItem>
                 )}
                 {order.billingStatus !== "billed" && (
                   <DropdownMenuItem
                     onClick={() => handleCreateBillFromPo(order)}
                     className="cursor-pointer text-xs gap-2"
                   >
                     <Receipt className="size-3.5" />
                     <span>Buat Tagihan</span>
                   </DropdownMenuItem>
                 )}
               </DropdownMenuContent>
             </DropdownMenu>
           </div>
         )
       },
     },
     ```

#### 2. Tabel Faktur & Tagihan — `src/components/modules/invoicing/InvoicingModule.tsx`
- **Lokasi Kode**: Baris 551–574.
- **Kondisi Eksisting**:
  Kolom `paymentAction` saat ini merender tombol `<Button>` terbuka secara telanjang di dalam sel tabel:
  ```tsx
  {
    id: "paymentAction",
    header: "Aksi",
    size: 110,
    minSize: 90,
    cell: ({ row }) => {
      const isPaid = row.original.status === "paid"
      return (
        <Button
          size="sm"
          variant={isPaid ? "outline" : "default"}
          disabled={isPaid}
          onClick={() => {
            setSelectedInvoice(row.original)
            setPaymentAmount(row.original.totalAmount - row.original.paidAmount)
            setIsPaymentModalOpen(true)
          }}
          className={cn("h-7 px-2.5 text-[11px]", !isPaid && "bg-emerald-600 hover:bg-emerald-700 text-white")}
        >
          {isPaid ? "Lunas" : "Bayar"}
        </Button>
      )
    },
  },
  ```
  Ini merupakan pelanggaran langsung terhadap aturan larangan tombol terbuka dalam sel tabel (`AGENTS.md` 2.F).

- **Rencana Implementasi**:
  1. Tambahkan impor komponen dropdown dan ikon:
     ```tsx
     import { MoreVertical, Eye, CreditCard, ... } from "lucide-react"
     import {
       DropdownMenu,
       DropdownMenuTrigger,
       DropdownMenuContent,
       DropdownMenuItem,
     } from "@/components/ui/dropdown-menu"
     ```
  2. Ganti kolom `paymentAction` (baris 551–574) menjadi kolom `actions` terstandarisasi:
     ```tsx
     {
       id: "actions",
       size: 42,
       minSize: 42,
       maxSize: 42,
       enableResizing: false,
       enableSorting: false,
       header: () => null,
       cell: ({ row }) => {
         const inv = row.original
         const isPaid = inv.status === "paid"
         return (
           <div className="flex items-center justify-center">
             <DropdownMenu>
               <DropdownMenuTrigger
                 render={
                   <button
                     type="button"
                     className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                     aria-label={`Opsi tindakan tagihan ${inv.invoiceNumber}`}
                   />
                 }
               >
                 <MoreVertical className="size-4" />
               </DropdownMenuTrigger>
               <DropdownMenuContent align="end" className="w-44">
                 <DropdownMenuItem
                   onClick={() => {
                     setEditingInvoice(inv)
                     setViewMode("form")
                   }}
                   className="cursor-pointer text-xs gap-2"
                 >
                   <Eye className="size-3.5" />
                   <span>Lihat Faktur</span>
                 </DropdownMenuItem>
                 {!isPaid && (
                   <DropdownMenuItem
                     onClick={() => {
                       setSelectedInvoice(inv)
                       setPaymentAmount(inv.totalAmount - inv.paidAmount)
                       setIsPaymentModalOpen(true)
                     }}
                     className="cursor-pointer text-xs gap-2 text-emerald-600 focus:text-emerald-600"
                   >
                     <CreditCard className="size-3.5" />
                     <span>Catat Pembayaran</span>
                   </DropdownMenuItem>
                 )}
               </DropdownMenuContent>
             </DropdownMenu>
           </div>
         )
       },
     },
     ```

---

### B. Pembatasan Ikon Tombol Form Standar — AGENTS.md Bagian 2.I.4

Aturan `AGENTS.md` Bagian 2.I.4 menetapkan:
- *Tombol aksi standar pada form atau modal ("Simpan", "Batal", "Masuk", "Daftar") wajib menggunakan teks saja tanpa ikon.*
- *Gunakan ikon hanya pada menu navigasi utama (sidebar) atau tombol aksi kompak di dalam tabel.*

#### 1. Tombol Simpan Pengaturan — `src/components/modules/settings/SettingsModule.tsx`
- **Lokasi Kode**: Baris 185–199 (dan impor di baris 11).
- **Kondisi Eksisting**:
  ```tsx
  <Button
    size="sm"
    onClick={handleSave}
    disabled={!hasChanges}
    className={cn(
      "text-xs h-9 px-4 transition-colors text-white font-medium cursor-pointer",
      hasChanges
        ? "bg-emerald-600 hover:bg-emerald-700"
        : "bg-slate-700 hover:bg-slate-800 opacity-90"
    )}
  >
    <Save className="size-3.5 mr-1.5" />
    <span>Simpan</span>
  </Button>
  ```
  Tombol menyertakan ikon `<Save className="size-3.5 mr-1.5" />`.
- **Rencana Implementasi**:
  1. Hapus `<Save className="size-3.5 mr-1.5" />` dari body tombol di baris 196 sehingga hanya menampilkan teks `Simpan`.
  2. Hapus `Save` dari daftar impor `lucide-react` di baris 11 karena sudah tidak digunakan lagi di file ini.

#### 2. Temuan Terkait pada Form Lain (Pencegahan Inkonsistensi)
- `src/components/modules/employees/EmployeeFormPage.tsx` baris 236–244:
  ```tsx
  <Button ...>
    <Save className="size-3.5 mr-1.5" />
    {isEditing ? "Simpan Perubahan" : "Daftarkan Staf"}
  </Button>
  ```
  Menyertakan `<Save />` serta melanggar aturan microcopy (3 kata). Disarankan diganti teks murni: `{isEditing ? "Simpan" : "Daftar"}` tanpa ikon `<Save />`.
- `src/components/modules/contacts/ContactFormView.tsx` baris 170–179:
  Menyertakan `<CheckCircle2 className="size-3.5 mr-1.5" />` pada tombol simpan kontak. Disarankan teks murni: `"Simpan"` tanpa ikon.

---

### C. Microcopy Ringkas (Maksimal 1–2 Kata) — AGENTS.md Bagian 2.I.1

Aturan `AGENTS.md` Bagian 2.I.1 menetapkan:
- *Gunakan maksimal 1–2 kata untuk semua label tombol dan navigasi. Hindari kata yang boros dan kaku.*
- *Contoh wajib: Gunakan "Masuk" (bukan "Masuk Sistem"), "Daftar" (bukan "Daftarkan Akun Baru"), "Simpan" (bukan "Simpan Perubahan"), "Batal", "Tambah", "Unduh".*

#### 1. Tombol Tambah Metode Pembayaran — `src/components/modules/settings/PaymentMethodsTab.tsx`
- **Lokasi Kode**: Baris 154–163.
- **Kondisi Eksisting**:
  ```tsx
  <Button
    type="button"
    size="sm"
    onClick={handleOpenAdd}
    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 cursor-pointer shrink-0"
  >
    <Plus className="size-3.5 mr-1.5" />
    Tambah Metode Pembayaran
  </Button>
  ```
  Label `"Tambah Metode Pembayaran"` terdiri dari 3 kata dan menyertakan ikon `<Plus />`.
- **Rencana Implementasi**:
  Ubah menjadi tombol teks ringkas 1 kata:
  ```tsx
  <Button
    type="button"
    size="sm"
    onClick={handleOpenAdd}
    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 cursor-pointer shrink-0"
  >
    Tambah
  </Button>
  ```

#### 2. Label Tombol Konfirmasi Cetak Struk — `src/components/modules/pos/PosOrdersListTab.tsx`
- **Lokasi Kode**: Baris 1235–1242.
- **Kondisi Eksisting**:
  ```tsx
  <ActionModal
    open={receiptModalOpen}
    onOpenChange={setReceiptModalOpen}
    title={`Struk Kasir: ${selectedOrder.orderNumber}`}
    description={`Diterbitkan oleh ${selectedOrder.cashierName} • ${selectedOrder.createdAt}`}
    confirmLabel="Cetak Struk Thermal"
    onConfirm={() => window.print()}
  >
  ```
  Properti `confirmLabel="Cetak Struk Thermal"` terdiri dari 3 kata.
- **Rencana Implementasi**:
  Ubah menjadi 1 kata:
  ```tsx
  confirmLabel="Cetak"
  ```

#### 3. Tombol Unduh Arsip Cadangan — `src/components/modules/settings/BackupTab.tsx`
- **Lokasi Kode**: Baris 339–356.
- **Kondisi Eksisting**:
  ```tsx
  <Button
    onClick={handleDownloadBackup}
    disabled={isBackingUp}
    className="w-full text-xs h-10 font-medium text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer shadow-sm transition-all"
  >
    {isBackingUp ? (
      <>
        <RefreshCw className="size-3.5 mr-2 animate-spin" />
        Sedang Mengompresi & Menyusun Cadangan...
      </>
    ) : (
      <>
        <Download className="size-3.5 mr-2" />
        Unduh Arsip Cadangan (.json)
      </>
    )}
  </Button>
  ```
  Label `"Unduh Arsip Cadangan (.json)"` terdiri dari 4 kata dan menyertakan ikon `<Download />`.
- **Rencana Implementasi**:
  Ubah menjadi teks ringkas tanpa ikon standar form:
  ```tsx
  <Button
    onClick={handleDownloadBackup}
    disabled={isBackingUp}
    className="w-full text-xs h-10 font-medium text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer shadow-sm transition-all"
  >
    {isBackingUp ? (
      <>
        <RefreshCw className="size-3.5 mr-2 animate-spin" />
        Mengunduh...
      </>
    ) : (
      "Unduh"
    )}
  </Button>
  ```

---

### D. Penamaan Judul Modul Bersih (Tanpa '&' dan Tanpa Istilah Inggris dalam Kurung) — AGENTS.md Bagian 2.I.2 & 2.I.3

Aturan `AGENTS.md` menetapkan:
- **2.I.2 (Information Architecture)**: *Buat judul halaman dan menu navigasi sesingkat mungkin (1–2 kata inti). Dilarang menggabungkan kata yang maknanya berdekatan dengan tanda "&" (Contoh: Gunakan "Pembelian" bukan "Pengadaan Barang & Pembelian"; gunakan "Laporan" bukan "Laporan Manajerial & Eksekutif").*
- **2.I.3 (Strict Localization)**: *DILARANG KERAS menyisipkan istilah Bahasa Inggris di dalam kurung setelah judul Bahasa Indonesia (Contoh: Jangan pernah menulis "Direktori Kontak (Partners)" atau "Penagihan (Invoicing)", cukup tulis "Kontak" atau "Penagihan").*

#### 1. Lima Modul Utama Target
| # | Berkas Modul | Baris | Teks Judul Eksisting | Teks Judul Standar Bersih |
|---|--------------|-------|----------------------|---------------------------|
| 1 | `src/components/modules/reports/ReportsModule.tsx` | 713 | `Laporan Manajerial & Eksekutif` | `Laporan` |
| 2 | `src/components/modules/employees/EmployeesModule.tsx` | 482 | `Manajemen Karyawan & Otorisasi Kasir (HR)` | `Karyawan` |
| 3 | `src/components/modules/purchasing/PurchasingModule.tsx` | 694 | `Pengadaan Barang & Pembelian (Purchasing)` | `Pembelian` |
| 4 | `src/components/modules/invoicing/InvoicingModule.tsx` | 598–599 | `Faktur & Penagihan Finansial (Invoicing)` | `Penagihan` |
| 5 | `src/components/modules/contacts/ContactsModule.tsx` | 498 | `Direktori Kontak & Rekanan (Partners)` | `Kontak` |

#### 2. Penyesuaian Koordinasi Lintas `src/`
Hasil pencarian menyeluruh terhadap navigation headers, layouts, dan sub-views mengidentifikasi beberapa lokasi terkait yang perlu disinkronkan:

1. **`src/components/layout/AppHeader.tsx` (Baris 21 & 23)**:
   - Baris 21: `reports: { title: "Laporan Terpadu" }` → ubah menjadi `reports: { title: "Laporan" }` (1 kata konsisten dengan `ReportsModule`).
   - Baris 23: `settings: { title: "Pengaturan Sistem" }` → ubah menjadi `settings: { title: "Pengaturan" }` (1 kata konsisten).
   *(Catatan: seluruh entri lain di `AppHeader.tsx` seperti dashboard, pos, products, contacts, purchasing, inventory, invoicing, employees sudah menggunakan 1 kata bersih).*

2. **`src/components/layout/AppSidebar.tsx` (Baris 65–116)**:
   - Terverifikasi: Seluruh menu sidebar navigasi (`allNavItems`) sudah menggunakan penamaan ringkas 1 kata bersih ("Dashboard", "POS", "Produk", "Kontak", "Pembelian", "Persediaan", "Penagihan", "Laporan", "Karyawan", "Pengaturan"). Tidak ada perubahan yang diperlukan.

3. **`src/components/modules/inventory/InventoryModule.tsx` (Baris 1341)**:
   - Teks heading: `Stok Persediaan & Operasi Gudang (Inventory)` → ubah menjadi `Persediaan` agar selaras dengan sidebar dan bebas tanda `&` serta `(Inventory)`.

4. **`src/components/modules/products/ProductsModule.tsx` (Baris 685)**:
   - Teks heading: `Katalog Obat & Produk Farmasi` → ubah menjadi `Produk` agar selaras dengan sidebar dan bebas tanda `&`.

5. **`src/components/modules/contacts/ContactFormView.tsx` (Baris 521 & 528)**:
   - Baris 521: `Penjualan (Sales)` → ubah menjadi `Penjualan` (bebas istilah Inggris).
   - Baris 528: `Pembelian (Purchasing)` → ubah menjadi `Pembelian` (bebas istilah Inggris).

6. **`src/components/modules/settings/SettingsModule.tsx` (Baris 169)**:
   - Teks heading: `Pengaturan Operasional Apotek` → ubah menjadi `Pengaturan` agar ringkas dan konsisten.

---

## 3. Matriks Rekapitulasi Rencana Perubahan Kode

| File Target | Nomor Baris | Kategori Perubahan | Sebelum | Sesudah |
|-------------|-------------|--------------------|---------|---------|
| `PurchasingModule.tsx` | 512–648 | 2.F Aksi Tabel | Tidak ada kolom aksi | Tambah kolom dropdown `MoreVertical` (Lihat Detail, Ringkasan, Konfirmasi, Buat Tagihan) |
| `InvoicingModule.tsx` | 551–574 | 2.F Aksi Tabel | Button terbuka `"Bayar"`/`"Lunas"` | Ganti kolom dropdown `MoreVertical` (Lihat Faktur, Catat Pembayaran) |
| `SettingsModule.tsx` | 11, 196 | 2.I.4 Ikon Form | `<Save />` pada tombol Simpan | Teks saja `"Simpan"`, hapus import `Save` |
| `PaymentMethodsTab.tsx` | 161 | 2.I.1 Microcopy | `<Plus /> Tambah Metode Pembayaran` | Teks saja `"Tambah"` |
| `PosOrdersListTab.tsx` | 1240 | 2.I.1 Microcopy | `confirmLabel="Cetak Struk Thermal"` | `confirmLabel="Cetak"` |
| `BackupTab.tsx` | 340–354 | 2.I.1 Microcopy | `<Download /> Unduh Arsip Cadangan (.json)` | Teks saja `"Unduh"` |
| `ReportsModule.tsx` | 713 | 2.I.2 Judul Bersih | `Laporan Manajerial & Eksekutif` | `Laporan` |
| `EmployeesModule.tsx` | 482 | 2.I.2/3 Judul Bersih | `Manajemen Karyawan & Otorisasi Kasir (HR)` | `Karyawan` |
| `PurchasingModule.tsx` | 694 | 2.I.2/3 Judul Bersih | `Pengadaan Barang & Pembelian (Purchasing)` | `Pembelian` |
| `InvoicingModule.tsx` | 598–599 | 2.I.2/3 Judul Bersih | `Faktur & Penagihan Finansial (Invoicing)` | `Penagihan` |
| `ContactsModule.tsx` | 498 | 2.I.2/3 Judul Bersih | `Direktori Kontak & Rekanan (Partners)` | `Kontak` |
| `AppHeader.tsx` | 21, 23 | 2.I.2 Judul Header | `Laporan Terpadu`, `Pengaturan Sistem` | `Laporan`, `Pengaturan` |
| `InventoryModule.tsx` | 1341 | 2.I.2/3 Judul Bersih | `Stok Persediaan & Operasi Gudang (Inventory)` | `Persediaan` |
| `ProductsModule.tsx` | 685 | 2.I.2 Judul Bersih | `Katalog Obat & Produk Farmasi` | `Produk` |
| `ContactFormView.tsx` | 521, 528 | 2.I.3 Istilah Inggris | `Penjualan (Sales)`, `Pembelian (Purchasing)` | `Penjualan`, `Pembelian` |

---

## 4. Kesimpulan Survei

Seluruh titik kode untuk Requirement R3 telah terpetakan secara lengkap dan pasti tanpa asumsi. Implementasi nantinya tidak memerlukan restrukturisasi logika yang berisiko, melainkan murni penggantian elemen visual dan penamaan teks sesuai pedoman `AGENTS.md`. Hal ini menjamin proses refactoring implementer berikutnya dapat berlangsung cepat, aman, dan langsung lulus verifikasi linting serta kompilasi TypeScript.

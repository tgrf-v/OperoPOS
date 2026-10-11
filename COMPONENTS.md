# Katalog Reusable Components - OperoPOS

Dokumen ini adalah referensi resmi untuk seluruh **komponen UI yang dapat digunakan kembali (*reusable components*)** pada aplikasi **OperoPOS**. Seluruh komponen ini berada di bawah direktori `src/components/common/` dan diekspor melalui satu pintu masuk di:

```tsx
import {
  OperoLogo,
  OperoIcon,
  DataTable,
  SideDrawer,
  ActionModal,
  AlertBanner,
  StatusBadge,
  FeatureCard,
  KeyValueRow,
  OrderItemRow,
  SearchInput,
  MarkdownRenderer,
} from "@/components/common"
```

---

## Aturan Penggunaan Komponen untuk Pengembang & AI

1. **Wajib Memeriksa Komponen yang Tersedia**: Sebelum membuat tampilan atau halaman baru (seperti modul Kontak, POS Kasir, Purchasing, Stok Persediaan, Faktur, dll.), **wajib** menggunakan komponen yang sudah ada dalam katalog ini.
2. **Dilarang Membuat Komponen UI Baru Dari Nol**: Jika suatu fitur membutuhkan modal, panel samping, tabel data, badge status, baris transaksi, atau input pencarian, gunakan komponen yang sudah terdaftar di bawah ini.
3. **Ekstrak Komponen Baru**: Jika ada kebutuhan pola UI baru yang akan digunakan di lebih dari satu tempat, buat file terpisah di `src/components/common/[NamaKomponen].tsx` dan daftarkan ke `src/components/common/index.ts` serta perbarui dokumen ini.
4. **Style Visual**: Mematuhi panduan monokromatik bersih dengan aksen warna OperoPOS Emerald Green (`#16a34a`) dan Slate Charcoal (`#475569`).

---

## Daftar Komponen & Dokumentasi Penggunaan

### 1. OperoLogo & OperoIcon
Komponen resmi logo dan ikon aplikasi OperoPOS berbasis vektor SVG murni (scalable & tajam di semua resolusi).

- **File**: `src/components/common/OperoLogo.tsx`
- **Props**:
  - `variant`: `"full"` (ikon + teks OperoPOS) | `"icon"` (hanya ikon kapsul medis).
  - `size`: `"sm"` (24px) | `"md"` (32px) | `"lg"` (40px) | `"xl"` (48px).
  - `showSubtitle`: `boolean` (menampilkan subjudul di bawah teks OperoPOS).
  - `subtitle`: `string` (teks subjudul kustom).

```tsx
// Menampilkan logo lengkap dengan subjudul
<OperoLogo size="md" variant="full" showSubtitle subtitle="Sistem POS & Manajemen Apotek" />

// Menampilkan hanya ikon untuk favicon / avatar / sidebar ringkas
<OperoIcon size={32} />
```

---

### 2. DataTable
Tabel data interaktif bergaya **Odoo list view** berbasis `@tanstack/react-table` dan komponen `Table` shadcn/ui.

- **File**: `src/components/common/DataTable.tsx`
- **Fitur Utama**:
  - **Column Drag Resizing**: Kolom dapat diperlebar/diperkecil dengan menarik pembatas header (`cursor-col-resize`), dan dapat di-double click untuk me-reset ukuran.
  - **Row Selection**: Checkbox seleksi baris (termasuk select all di header) dengan penghitung baris terpilih.
  - **Sorting & Search**: Pengurutan per kolom dan filter pencarian instan terintegrasi.
  - **Paginasi**: Navigasi halaman cepat.

```tsx
<DataTable
  columns={columns}
  data={dataList}
  searchKey="name"
  searchPlaceholder="Cari nama produk atau data..."
/>
```

---

### 3. SideDrawer
Panel geser samping (*slide-over sheet*) untuk keranjang kasir POS, filter data lanjutan, atau panel formulir cepat.

- **File**: `src/components/common/SideDrawer.tsx`
- **Keunggulan**: Memiliki container scrollable otomatis dengan padding horizontal aman (`px-4 sm:px-6 py-4 flex-1 overflow-y-auto`) sehingga teks dan angka di tepi kanan tidak akan terpotong batas layar.
- **Props**:
  - `trigger`: Element pemicu (biasanya tombol).
  - `title`: Judul panel drawer.
  - `description`: Deskripsi singkat header.
  - `children`: Konten isi panel (scrollable otomatis).
  - `footer`: Konten footer tombol aksi (terpasang rapi di bagian bawah dengan garis pemisah).
  - `side`: `"right"` (default) | `"left"` | `"top"` | `"bottom"`.

```tsx
<SideDrawer
  trigger={<Button variant="outline">Buka Keranjang</Button>}
  title="Antrean Keranjang Kasir"
  description="Daftar item belanja pelanggan saat ini."
  footer={
    <div className="w-full space-y-3">
      <div className="flex justify-between font-semibold">
        <span>Total</span>
        <span className="font-mono">Rp 76.000</span>
      </div>
      <Button className="w-full">Lanjut ke Pembayaran</Button>
    </div>
  }
>
  <div className="flex flex-col">
    {items.map((item) => (
      <OrderItemRow key={item.id} title={item.title} price={item.price} />
    ))}
  </div>
</SideDrawer>
```

---

### 4. ActionModal
Dialog modal serbaguna untuk konfirmasi pembayaran kasir, verifikasi aksi sensitif, atau pop-up detail.

- **File**: `src/components/common/ActionModal.tsx`
- **Props**:
  - `trigger`: Element pemicu modal.
  - `title`: Judul dialog modal.
  - `description`: Deskripsi konfirmasi.
  - `confirmLabel`: Label tombol konfirmasi (misal: "Selesaikan Transaksi").
  - `cancelLabel`: Label tombol batal (default: "Batal").
  - `confirmVariant`: `"default"` | `"destructive"` | `"secondary"`.
  - `onConfirm`: Callback fungsi saat tombol konfirmasi diklik.
  - `onCancel`: Callback fungsi saat dibatalkan.

```tsx
<ActionModal
  trigger={<Button>Konfirmasi Bayar</Button>}
  title="Konfirmasi Pembayaran Kasir"
  description="Verifikasi nilai transaksi sebelum cetak struk."
  confirmLabel="Cetak Struk"
  onConfirm={handleCompletePayment}
>
  <div className="space-y-1">
    <KeyValueRow label="Nomor Transaksi" value="POS-001" isMono />
    <KeyValueRow label="Total Tagihan" value="Rp 90.500" isMono />
    <KeyValueRow label="Kembalian" value="Rp 9.500" isTotal isMono />
  </div>
</ActionModal>
```

---

### 5. StatusBadge
Badge status entitas untuk produk farmasi, dokumen transaksi, atau status faktur.

- **File**: `src/components/common/StatusBadge.tsx`
- **Varian**:
  - `success`: Warna hijau emerald OperoPOS solid (`bg-emerald-600 text-white font-medium`).
  - `warning`: Warna border abu-abu netral dengan latar muted untuk stok kritis / pending.
  - `danger`: Warna merah solid kontras tinggi (`bg-red-600 text-white font-medium`) untuk stok habis / pembatalan.
  - `neutral`: Abu-abu lembut untuk arsip / status sekunder.
  - `info`: Tampilan sekunder untuk status informatif.

```tsx
<StatusBadge variant="success">Tersedia</StatusBadge>
<StatusBadge variant="warning">Stok Kritis</StatusBadge>
<StatusBadge variant="danger">Habis</StatusBadge>
```

---

### 6. OrderItemRow
Komponen baris item pesanan belanja / transaksi kasir. Menampilkan nama barang, rincian kuantitas/harga satuan, dan nominal rupiah yang rapi.

- **File**: `src/components/common/OrderItemRow.tsx`
- **Props**:
  - `title`: Nama barang / obat.
  - `subtitle`: Keterangan kuantitas atau formula (misal: `"2 Strip x Rp 6.500"`).
  - `price`: Nominal harga (bisa `number` atau `string`, angka otomatis diformat ke Rupiah `Rp xx.xxx`).
  - `borderBottom`: `boolean` (default `true`).

```tsx
<OrderItemRow
  title="Paracetamol 500mg Tablet"
  subtitle="2 Strip x Rp 6.500"
  price={13000}
/>
```

---

### 7. KeyValueRow
Baris data kunci-nilai untuk rincian pembayaran, struk POS, atau informasi ringkasan invoice.

- **File**: `src/components/common/KeyValueRow.tsx`
- **Props**:
  - `label`: Label sebelah kiri.
  - `value`: Nilai sebelah kanan.
  - `isTotal`: `boolean` (membuat teks lebih tebal dan besar untuk total akhir).
  - `isMono`: `boolean` (menggunakan font monospace untuk nominal angka atau kode SKU).
  - `borderBottom`: `boolean` (garis pemisah tipis di bawah baris).

```tsx
<KeyValueRow label="Total Tagihan" value="Rp 90.500" isMono />
<KeyValueRow label="Kembalian (Change)" value="Rp 9.500" isTotal isMono />
```

---

### 8. SearchInput
Input pencarian standar yang terintegrasi dengan icon search di sebelah kiri dan tombol clear (silang) otomatis saat input memiliki isi.

- **File**: `src/components/common/SearchInput.tsx`
- **Props**: Mendukung semua atribut standar `<input>` ditambah `onClear?: () => void`.

```tsx
<SearchInput
  placeholder="Cari obat, resep, atau faktur..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  onClear={() => setSearchTerm("")}
/>
```

---

### 9. FeatureCard
Kartu modular untuk menampilkan daftar modul sistem, kartu navigasi fitur, atau metrik dashboard.

- **File**: `src/components/common/FeatureCard.tsx`
- **Props**:
  - `title`: Judul fitur / modul.
  - `description`: Deskripsi ringkas.
  - `icon`: Komponen icon Lucide.
  - `tag`: Label tag status di pojok kanan atas (misal: `"Fase 1"`).
  - `onClick`: Fungsi saat kartu diklik.

```tsx
<FeatureCard
  title="Point of Sale (POS)"
  description="Kasir layar sentuh cepat, pembulatan tunai, dan mode offline."
  icon={ShoppingCart}
  tag="Fase 4"
/>
```

---

### 10. AlertBanner
Banner peringatan / callout untuk audit 3-way matching, pesan kesalahan sistem, atau info penting.

- **File**: `src/components/common/AlertBanner.tsx`
- **Props**:
  - `variant`: `"default"` | `"info"` | `"warning"` | `"destructive"` | `"success"`.
  - `title`: Judul alert.
  - `description`: Isi pesan keterangan.
  - `icon`: Icon Lucide opsional.

```tsx
<AlertBanner
  variant="warning"
  title="Peringatan Validasi"
  description="Tagihan vendor melebihi kuantitas penerimaan barang di gudang."
/>
```

---

### 11. MarkdownRenderer
Renderer konten teknis berbasis AST TanStack Markdown yang aman dan deterministik untuk merender dokumentasi dan respons sistem.

- **File**: `src/components/common/MarkdownRenderer.tsx`

```tsx
<MarkdownRenderer content={markdownText} />
```

---

### 12. FormSelect
Komponen pengganti elemen HTML native `<select>` berbasis Base UI / shadcn/ui Select, mematuhi aturan strict arsitektur UI OperoPOS.

- **File**: `src/components/common/FormSelect.tsx`
- **Props**:
  - `value`: `string`
  - `onValueChange`: `(value: string) => void`
  - `options`: `{ value: string; label: string }[]`
  - `placeholder?`: `string` (default: "Pilih opsi...")
  - `className?`: `string`
  - `disabled?`: `boolean`

```tsx
<FormSelect
  value={selectedOption}
  onValueChange={setSelectedOption}
  options={[
    { value: "vendor", label: "Pemasok (PBF)" },
    { value: "customer", label: "Pelanggan / Member" },
  ]}
  placeholder="Pilih tipe..."
/>
```

---

### 13. ResponsiveTabs
Komponen navigasi tab responsif (pola *Responsive Tab-to-Select*). Menampilkan deretan tab horizontal bergaris bawah emerald di desktop, dan secara otomatis beralih menjadi Select Dropdown kompak di mobile/smartphone tanpa memakan tinggi layar.

- **File**: `src/components/common/ResponsiveTabs.tsx`
- **Props**:
  - `tabs`: `{ id: T; label: string; icon?: ComponentType }[]`
  - `activeTab`: `T`
  - `onTabChange`: `(id: T) => void`
  - `variant?`: `"underline"` (default) | `"pill"`
  - `className?`: `string`

```tsx
<ResponsiveTabs
  tabs={[
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "orders", label: "Order", icon: ShoppingCart },
    { id: "sessions", label: "Sesi", icon: History },
  ]}
  activeTab={activeTab}
  onTabChange={setActiveTab}
/>
```

---

### 14. ImportModal
Dialog universal untuk alur impor berkas spreadsheet CSV ke sistem OperoPOS. Dilengkapi fasilitas unduh template format CSV resmi Odoo, pratinjau data parsed dengan deteksi header, validasi kolom wajib, dan pelacakan progress impor real-time.

- **File**: `src/components/common/ImportModal.tsx`
- **Props**:
  - `open`: `boolean`
  - `onOpenChange`: `(open: boolean) => void`
  - `title`: `string`
  - `description?`: `string`
  - `templateFilename`: `string`
  - `onDownloadTemplate`: `() => void`
  - `onImportData`: `(rows: Record<string, string>[]) => Promise<void> | void`
  - `requiredHeaders?`: `string[]`

```tsx
<ImportModal
  open={isImportOpen}
  onOpenChange={setIsImportOpen}
  title="Impor Kontak Rekanan"
  description="Unggah berkas CSV daftar pemasok atau pelanggan farmasi."
  templateFilename="template_kontak_rekanan.csv"
  onDownloadTemplate={handleDownloadTemplate}
  onImportData={handleImportData}
  requiredHeaders={["Nama Mitra / Rekanan"]}
/>
```


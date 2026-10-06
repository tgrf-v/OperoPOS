import * as React from "react"
import { Boxes, CalendarClock, Layers, MapPin, Plus, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { PharmacySettings, StorageLocation } from "@/services"

interface InventoryTabProps {
  data: PharmacySettings["inventory"]
  onChange: <K extends keyof PharmacySettings["inventory"]>(
    field: K,
    value: PharmacySettings["inventory"][K]
  ) => void
}

export function InventoryTab({ data, onChange }: InventoryTabProps) {
  const [newLocationName, setNewLocationName] = React.useState("")
  const [newLocationZone, setNewLocationZone] = React.useState("")
  const [newLocationTemp, setNewLocationTemp] = React.useState("Suhu Ruang (<25°C)")

  const handleAddLocation = () => {
    if (!newLocationName.trim()) return
    const newLoc: StorageLocation = {
      id: "loc-" + Date.now(),
      name: newLocationName.trim(),
      zone: newLocationZone.trim() || "Umum",
      temperature: newLocationTemp,
    }
    onChange("storageLocations", [...data.storageLocations, newLoc])
    setNewLocationName("")
    setNewLocationZone("")
  }

  const handleRemoveLocation = (id: string) => {
    onChange(
      "storageLocations",
      data.storageLocations.filter((loc) => loc.id !== id)
    )
  }

  return (
    <div className="space-y-6">
      {/* Manajemen Batch & Metode Pengeluaran */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Boxes className="size-4 text-emerald-600" />
            Manajemen Nomor Batch / Lot Produk
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Lacak Nomor Batch Obat</label>
              <p className="text-xs text-muted-foreground">
                Wajibkan pencatatan nomor batch pabrikan saat penerimaan barang dari PBF untuk kepatuhan regulasi BPOM.
              </p>
            </div>
            <Switch
              checked={data.trackBatchLot}
              onCheckedChange={(val) => onChange("trackBatchLot", val)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Strategi Pengeluaran Obat di Kasir</label>
              <Select
                value={data.lotRemovalStrategy}
                onValueChange={(val) => {
                  if (val) onChange("lotRemovalStrategy", val as "fefo" | "fifo")
                }}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Pilih strategi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fefo">FEFO - First Expired First Out (Rekomendasi Farmasi)</SelectItem>
                  <SelectItem value="fifo">FIFO - First In First Out</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Format Tanggal Kedaluwarsa di Dokumen</label>
              <Select
                value={data.dateFormat}
                onValueChange={(val) => {
                  if (val) onChange("dateFormat", val as "DD/MM/YYYY" | "MM/YYYY")
                }}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Format tanggal" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY (Hari/Bulan/Tahun)</SelectItem>
                  <SelectItem value="MM/YYYY">MM/YYYY (Bulan/Tahun)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tanggal Kedaluwarsa & Batas Keamanan */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <CalendarClock className="size-4 text-emerald-600" />
            Pemantauan Tanggal Kedaluwarsa (Expiry Control)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Aktifkan Peringatan Kedaluwarsa</label>
              <p className="text-xs text-muted-foreground">
                Sistem memberikan tanda peringatan otomatis pada obat yang mendekati masa expired.
              </p>
            </div>
            <Switch
              checked={data.trackExpiryDate}
              onCheckedChange={(val) => onChange("trackExpiryDate", val)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Peringatan Dini (Alert Days)</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={data.expiryAlertDays}
                  onChange={(e) => onChange("expiryAlertDays", Number(e.target.value) || 0)}
                  className="bg-background text-sm font-mono w-28"
                />
                <span className="text-xs text-muted-foreground">hari sebelum expired</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Batas Penarikan dari Rak (Removal Days)</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={data.expiryRemovalDays}
                  onChange={(e) => onChange("expiryRemovalDays", Number(e.target.value) || 0)}
                  className="bg-background text-sm font-mono w-28"
                />
                <span className="text-xs text-muted-foreground">hari sebelum expired</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Blokir Penjualan Obat yang Melewati Batas Penarikan</label>
              <p className="text-xs text-muted-foreground">
                Mencegah kasir menambahkan obat ke keranjang belanja jika sisa masa expired telah berada di bawah batas penarikan.
              </p>
            </div>
            <Switch
              checked={data.blockExpiredSales}
              onCheckedChange={(val) => onChange("blockExpiredSales", val)}
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Cetak Nomor Batch & ED di Surat Jalan / Faktur</label>
              <p className="text-xs text-muted-foreground">
                Sematkan rincian lot pabrik dan tanggal ED saat mencetak dokumen pengeluaran barang.
              </p>
            </div>
            <Switch
              checked={data.printBatchOnDeliverySlip}
              onCheckedChange={(val) => onChange("printBatchOnDeliverySlip", val)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Multi-Satuan Kemasan (UoM) */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Layers className="size-4 text-emerald-600" />
            Multi-Satuan Kemasan Farmasi (UoM)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Aktifkan Konversi Multi-Kemasan (Box, Strip, Tablet)</label>
              <p className="text-xs text-muted-foreground">
                Izinkan pembelian dari PBF dalam satuan Box dan penjualan ke pasien dalam satuan Strip atau Butir dengan pemotongan stok otomatis.
              </p>
            </div>
            <Switch
              checked={data.enableMultiUom}
              onCheckedChange={(val) => onChange("enableMultiUom", val)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Manajemen Lokasi Rak & Lemari Obat */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <MapPin className="size-4 text-emerald-600" />
            Manajemen Lokasi Rak & Lemari Penyimpanan Obat
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="divide-y divide-border/60 border border-border/60 rounded-md overflow-hidden bg-background">
            {data.storageLocations.map((loc) => (
              <div key={loc.id} className="p-3 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-foreground">{loc.name}</div>
                  <div className="text-xs text-muted-foreground">
                    Zona: {loc.zone} • Suhu: {loc.temperature}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveLocation(loc.id)}
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-red-600"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Form Tambah Lokasi */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <Input
              value={newLocationName}
              onChange={(e) => setNewLocationName(e.target.value)}
              placeholder="Nama Rak / Lemari"
              className="bg-background text-sm"
            />
            <Input
              value={newLocationZone}
              onChange={(e) => setNewLocationZone(e.target.value)}
              placeholder="Zona / Kategori Obat"
              className="bg-background text-sm"
            />
            <div className="flex gap-2">
              <Select
                value={newLocationTemp}
                onValueChange={(val) => {
                  if (val) setNewLocationTemp(val)
                }}
              >
                <SelectTrigger className="bg-background flex-1">
                  <SelectValue placeholder="Suhu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Suhu Ruang (<25°C)">Suhu Ruang (&lt;25°C)</SelectItem>
                  <SelectItem value="Dingin (2°C - 8°C)">Dingin (2°C - 8°C)</SelectItem>
                  <SelectItem value="Sejuk (8°C - 15°C)">Sejuk (8°C - 15°C)</SelectItem>
                  <SelectItem value="Suhu Ruang Terkendali">Suhu Ruang Terkendali</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="button"
                onClick={handleAddLocation}
                disabled={!newLocationName.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
              >
                <Plus className="size-4 mr-1" />
                Tambah
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

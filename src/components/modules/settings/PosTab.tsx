import { Users, Coins, ShieldAlert, Lock, Landmark, Zap } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormSelect } from "@/components/common"
import type { PharmacySettings } from "@/services"

interface PosTabProps {
  data: PharmacySettings["pos"]
  onChange: <K extends keyof PharmacySettings["pos"]>(field: K, value: PharmacySettings["pos"][K]) => void
}

export function PosTab({ data, onChange }: PosTabProps) {
  return (
    <div className="space-y-6">
      {/* Tampilan & Efisiensi Transaksi Kasir */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Zap className="size-4 text-emerald-600" />
            Tampilan & Kecepatan Layanan Kasir
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Tombol Pembayaran Cepat (Fast Payment)</label>
              <p className="text-xs text-muted-foreground">
                Menampilkan tombol pintasan pecahan uang pas di layar kasir untuk memproses transaksi sekali klik tanpa membuka dialog pembayaran.
              </p>
            </div>
            <Switch
              checked={data.fastPaymentButtons}
              onCheckedChange={(val) => onChange("fastPaymentButtons", val)}
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Sertakan Gambar Produk di Layar Kasir</label>
              <p className="text-xs text-muted-foreground">
                Menampilkan thumbnail gambar obat pada kartu katalog produk di layar kasir. Nonaktifkan jika ingin tampilan berbasis teks yang lebih padat dan ringan.
              </p>
            </div>
            <Switch
              checked={data.showProductImages}
              onCheckedChange={(val) => onChange("showProductImages", val)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Multi-Kasir & Keamanan PIN */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Users className="size-4 text-emerald-600" />
            Manajemen Sesi Kasir & Keamanan PIN
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Mode Multi-Kasir per Sesi</label>
              <p className="text-xs text-muted-foreground">
                Izinkan staf kasir berganti sesi dengan cepat menggunakan PIN 4 digit tanpa logout aplikasi.
              </p>
            </div>
            <Switch
              checked={data.multiCashier}
              onCheckedChange={(val) => onChange("multiCashier", val)}
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Wajib PIN Apoteker untuk Pembatalan (Void)</label>
              <p className="text-xs text-muted-foreground">
                Penghapusan item transaksi atau pembatalan nota kasir memerlukan otorisasi PIN Apoteker/Supervisor.
              </p>
            </div>
            <Switch
              checked={data.requireManagerPinForVoid}
              onCheckedChange={(val) => onChange("requireManagerPinForVoid", val)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Pembulatan Kas Tunai (Cash Rounding) */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Coins className="size-4 text-emerald-600" />
            Pembulatan Kas Tunai (Cash Rounding)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Aktifkan Pembulatan Nominal Kas Tunai</label>
              <p className="text-xs text-muted-foreground">
                Terapkan pembulatan otomatis khusus pembayaran tunai untuk mempermudah uang kembalian fisik. Pembayaran kartu tetap memakai nominal presisi.
              </p>
            </div>
            <Switch
              checked={data.cashRounding}
              onCheckedChange={(val) => onChange("cashRounding", val)}
            />
          </div>

          {data.cashRounding && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Pecahan Pembulatan Terkecil</label>
                <FormSelect
                  value={String(data.cashRoundingUnit)}
                  onValueChange={(val) => onChange("cashRoundingUnit", Number(val))}
                  options={[
                    { value: "100", label: "Rp 100" },
                    { value: "500", label: "Rp 500" },
                    { value: "1000", label: "Rp 1.000" },
                  ]}
                  placeholder="Pilih pecahan"
                  className="bg-white dark:bg-card"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Metode Pembulatan</label>
                <FormSelect
                  value={data.cashRoundingMethod}
                  onValueChange={(val) =>
                    onChange("cashRoundingMethod", val as "up" | "down" | "half_up")
                  }
                  options={[
                    { value: "half_up", label: "Pecahan Terdekat" },
                    { value: "down", label: "Selalu ke Bawah" },
                    { value: "up", label: "Selalu ke Atas" },
                  ]}
                  placeholder="Pilih metode"
                  className="bg-white dark:bg-card"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Kontrol Penutupan Sesi (Cash Closing) */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <ShieldAlert className="size-4 text-emerald-600" />
            Toleransi Selisih Kas Penutupan Sesi (Cash Closing)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Maksimal Toleransi Selisih Kas (Rp)</label>
              <Input
                type="number"
                value={data.cashClosingMaxDifference}
                onChange={(e) => onChange("cashClosingMaxDifference", Number(e.target.value) || 0)}
                placeholder="10000"
                className="bg-white dark:bg-card text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Tindakan Jika Selisih Melebihi Toleransi</label>
              <FormSelect
                value={data.cashClosingAction}
                onValueChange={(val) =>
                  onChange("cashClosingAction", val as "manager_pin" | "warning_only" | "block_close")
                }
                options={[
                  { value: "manager_pin", label: "Wajib PIN Apoteker" },
                  { value: "warning_only", label: "Catat Selisih & Lanjutkan" },
                  { value: "block_close", label: "Kunci Sesi Kasir" },
                ]}
                placeholder="Pilih tindakan"
                className="bg-white dark:bg-card"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pembatasan Harga & Akun Jurnal */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="size-4 text-emerald-600" />
            Kontrol Harga, Audit Trail & Buku Kas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Kunci Perubahan Harga Manual di Layar Kasir</label>
              <p className="text-xs text-muted-foreground">
                Mencegah kasir biasa mengubah harga jual obat secara sepihak saat melayani transaksi.
              </p>
            </div>
            <Switch
              checked={data.restrictPriceModification}
              onCheckedChange={(val) => onChange("restrictPriceModification", val)}
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Kunci Jejak Transaksi Permanen (Audit Trail Ketat)</label>
              <p className="text-xs text-muted-foreground">
                Mencegah penghapusan transaksi penjualan kasir yang sudah selesai. Koreksi data wajib melalui nota retur resmi.
              </p>
            </div>
            <Switch
              checked={data.restrictiveAuditTrail}
              onCheckedChange={(val) => onChange("restrictiveAuditTrail", val)}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Buku Kas Laci Tunai</label>
              <div className="relative">
                <Landmark className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.cashJournalAccount}
                  onChange={(e) => onChange("cashJournalAccount", e.target.value)}
                  placeholder="Kas Laci Utama (IDR)"
                  className="pl-9 bg-white dark:bg-card text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Buku Kas Pembayaran Kartu (EDC)</label>
              <div className="relative">
                <Landmark className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.bankJournalAccount}
                  onChange={(e) => onChange("bankJournalAccount", e.target.value)}
                  placeholder="Bank BCA Operasional (EDC)"
                  className="pl-9 bg-white dark:bg-card text-sm"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

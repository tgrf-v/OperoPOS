import { Users, Coins, ShieldAlert, Lock, Landmark } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { PharmacySettings } from "@/services"

interface PosTabProps {
  data: PharmacySettings["pos"]
  onChange: <K extends keyof PharmacySettings["pos"]>(field: K, value: PharmacySettings["pos"][K]) => void
}

export function PosTab({ data, onChange }: PosTabProps) {
  return (
    <div className="space-y-6">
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
                <Select
                  value={String(data.cashRoundingUnit)}
                  onValueChange={(val) => {
                    if (val) onChange("cashRoundingUnit", Number(val))
                  }}
                >
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Pilih pecahan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100">Rp 100 (Kelipatan Ratusan)</SelectItem>
                    <SelectItem value="500">Rp 500 (Kelipatan Lima Ratus)</SelectItem>
                    <SelectItem value="1000">Rp 1.000 (Kelipatan Ribuan)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">Metode Pembulatan</label>
                <Select
                  value={data.cashRoundingMethod}
                  onValueChange={(val) => {
                    if (val) onChange("cashRoundingMethod", val as "up" | "down" | "half_up")
                  }}
                >
                  <SelectTrigger className="bg-background">
                    <SelectValue placeholder="Pilih metode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="half_up">Pecahan Terdekat (Half-Up)</SelectItem>
                    <SelectItem value="down">Selalu ke Bawah (Floor)</SelectItem>
                    <SelectItem value="up">Selalu ke Atas (Ceil)</SelectItem>
                  </SelectContent>
                </Select>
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
                className="bg-background text-sm font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Tindakan Jika Selisih Melebihi Toleransi</label>
              <Select
                value={data.cashClosingAction}
                onValueChange={(val) => {
                  if (val) onChange("cashClosingAction", val as "manager_pin" | "warning_only" | "block_close")
                }}
              >
                <SelectTrigger className="bg-background">
                  <SelectValue placeholder="Pilih tindakan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager_pin">Opsi A: Wajib Otorisasi PIN Apoteker (Disarankan)</SelectItem>
                  <SelectItem value="warning_only">Opsi B: Catat Selisih & Lanjutkan Otomatis</SelectItem>
                  <SelectItem value="block_close">Opsi C: Kunci Total Sesi Kasir</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pembatasan Harga & Akun Jurnal */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="size-4 text-emerald-600" />
            Kontrol Harga & Buku Kas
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Buku Kas Laci Tunai</label>
              <div className="relative">
                <Landmark className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.cashJournalAccount}
                  onChange={(e) => onChange("cashJournalAccount", e.target.value)}
                  placeholder="Kas Laci Utama (IDR)"
                  className="pl-9 bg-background text-sm"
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
                  className="pl-9 bg-background text-sm"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

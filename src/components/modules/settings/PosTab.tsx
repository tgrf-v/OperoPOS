import * as React from "react"
import { Coins, ShieldAlert, Lock, Zap, Percent } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormSelect, ActionModal, Toast } from "@/components/common"
import { productsService, type PharmacySettings } from "@/services"

interface PosTabProps {
  data: PharmacySettings["pos"]
  onChange: <K extends keyof PharmacySettings["pos"]>(field: K, value: PharmacySettings["pos"][K]) => void
}

export function PosTab({ data, onChange }: PosTabProps) {
  const [isConfirmOpen, setIsConfirmOpen] = React.useState(false)
  const [isApplying, setIsApplying] = React.useState(false)
  const [toastMessage, setToastMessage] = React.useState<string | null>(null)

  const handleApplyPricingToProducts = async () => {
    try {
      setIsApplying(true)
      const count = await productsService.syncPrescriptionPricing(
        data.prescriptionPricingPolicy || "same",
        data.prescriptionRatioPercent || 0
      )
      setIsConfirmOpen(false)
      setToastMessage(`Berhasil memperbarui harga resep untuk ${count} produk obat.`)
    } catch (err: any) {
      console.error("Gagal memperbarui harga resep:", err)
      setToastMessage("Gagal memperbarui harga resep produk.")
    } finally {
      setIsApplying(false)
    }
  }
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

      {/* Kebijakan Penetapan Harga Resep */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Percent className="size-4 text-emerald-600" />
            Kebijakan Penetapan Harga Resep
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Metode Penentuan Harga Resep</label>
            <FormSelect
              value={data.prescriptionPricingPolicy || "same"}
              onValueChange={(val) =>
                onChange("prescriptionPricingPolicy", val as "same" | "ratio")
              }
              options={[
                { value: "same", label: "Sama dengan Harga Non-Resep (Rekomendasi)" },
                { value: "ratio", label: "Selisih Rasio Tetap (Diskon / Kenaikan Relatif)" },
              ]}
              placeholder="Pilih kebijakan harga resep"
              className="bg-white dark:bg-card"
            />
            <p className="text-xs text-muted-foreground pt-1">
              {(data.prescriptionPricingPolicy || "same") === "same"
                ? "Harga dan margin resep otomatis identik dengan harga non-resep masing-masing produk."
                : "Harga resep dihitung proporsional dari harga non-resep dengan persentase selisih tetap."}
            </p>
          </div>

          {data.prescriptionPricingPolicy === "ratio" && (
            <div className="space-y-2 pt-2 border-t border-border/50">
              <label className="text-xs font-medium text-foreground block">
                Persentase Selisih terhadap Harga Non-Resep (%)
              </label>
              <div className="relative max-w-xs">
                <Input
                  type="number"
                  value={data.prescriptionRatioPercent ?? 0}
                  onChange={(e) =>
                    onChange("prescriptionRatioPercent", Number(e.target.value) || 0)
                  }
                  placeholder="-5"
                  className="pr-8 bg-white dark:bg-card text-xs sm:text-sm font-mono h-9"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground select-none pointer-events-none">
                  %
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Gunakan angka negatif untuk diskon (contoh: -5 untuk diskon 5% pada resep) atau angka positif untuk kenaikan (contoh: +10 untuk kenaikan 10%).
              </p>
            </div>
          )}

          <div className="pt-3 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-foreground">Terapkan ke Seluruh Produk</span>
              <p className="text-xs text-muted-foreground">
                Perbarui harga dan margin resep seluruh produk obat yang ada di database saat ini.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isApplying}
              onClick={() => setIsConfirmOpen(true)}
              className="text-xs font-medium self-start sm:self-auto h-8 px-4"
            >
              {isApplying ? "Memproses..." : "Terapkan"}
            </Button>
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
                value={data.cashClosingAction || "warning_only"}
                onValueChange={(val) =>
                  onChange("cashClosingAction", val as "warning_only" | "block_close")
                }
                options={[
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

      {/* Pembatasan Harga & Audit Trail Kasir */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="size-4 text-emerald-600" />
            Kontrol Harga & Keamanan Audit Trail Kasir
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

          <div className="flex items-center justify-between py-2">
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
        </CardContent>
      </Card>

      {/* Modal Konfirmasi Sinkronisasi Massal */}
      <ActionModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Konfirmasi Pembaruan Harga Resep"
        confirmLabel={isApplying ? "Memproses..." : "Terapkan"}
        cancelLabel="Batal"
        confirmDisabled={isApplying}
        onConfirm={handleApplyPricingToProducts}
      >
        <div className="space-y-2 text-xs text-foreground leading-relaxed">
          <p>
            Apakah Anda yakin ingin memperbarui harga dan margin resep untuk seluruh produk obat di database sesuai kebijakan{" "}
            <strong>
              {(data.prescriptionPricingPolicy || "same") === "same"
                ? "Sama dengan Harga Non-Resep"
                : `Selisih Rasio ${data.prescriptionRatioPercent && data.prescriptionRatioPercent > 0 ? `+${data.prescriptionRatioPercent}` : data.prescriptionRatioPercent ?? 0}%`}
            </strong>
            ?
          </p>
          <p className="text-muted-foreground">
            Tindakan ini akan menghitung ulang seluruh harga tebus resep secara otomatis.
          </p>
        </div>
      </ActionModal>

      <Toast
        open={Boolean(toastMessage)}
        onClose={() => setToastMessage(null)}
        message={toastMessage || ""}
        variant="success"
      />
    </div>
  )
}

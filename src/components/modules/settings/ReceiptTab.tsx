import * as React from "react"
import { ReceiptText, Printer, Eye, Upload, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormSelect } from "@/components/common"
import type { PharmacySettings } from "@/services"

interface ReceiptTabProps {
  data: PharmacySettings["receipt"]
  companyName: string
  onChange: <K extends keyof PharmacySettings["receipt"]>(
    field: K,
    value: PharmacySettings["receipt"][K]
  ) => void
}

export function ReceiptTab({ data, companyName, onChange }: ReceiptTabProps) {
  const [logoError, setLogoError] = React.useState("")

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Ukuran berkas logo maksimal 2MB.")
      return
    }

    setLogoError("")
    const reader = new FileReader()
    reader.onload = (event) => {
      const base64Url = event.target?.result as string
      if (base64Url) {
        onChange("logoUrl", base64Url)
      }
    }
    reader.readAsDataURL(file)
  }
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Form Konfigurasi Struk (7 Kolom) */}
      <div className="lg:col-span-7 space-y-6">
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Printer className="size-4 text-emerald-600" />
              Format Printer Thermal
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Ukuran Lebar Kertas Printer</label>
              <FormSelect
                value={data.paperSize}
                onValueChange={(val) => onChange("paperSize", val as "58mm" | "80mm")}
                options={[
                  { value: "80mm", label: "80mm (Standar Kasir POS)" },
                  { value: "58mm", label: "58mm (Printer Mini / Portabel)" },
                ]}
                placeholder="Pilih ukuran kertas"
                className="bg-white dark:bg-card"
              />
            </div>

            <div className="flex items-center justify-between py-2 border-t border-border/50">
              <div className="space-y-0.5 pr-4">
                <label className="text-sm font-medium text-foreground">Tampilkan Logo di Puncak Struk</label>
                <p className="text-xs text-muted-foreground">
                  Gunakan cetak grafis logo apotek monokrom hitam-putih di awal kertas struk.
                </p>
              </div>
              <Switch
                checked={data.showLogo}
                onCheckedChange={(val) => onChange("showLogo", val)}
              />
            </div>

            {data.showLogo && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-semibold text-foreground">Berkas Logo Apotek</label>
                    <p className="text-[11px] text-muted-foreground">
                      Format PNG, JPG, SVG, WebP (Maks. 2MB). Disarankan logo monokrom hitam-putih.
                    </p>
                  </div>
                  {data.logoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onChange("logoUrl", "")}
                      className="h-7 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 px-2 cursor-pointer"
                    >
                      <Trash2 className="size-3.5 mr-1" />
                      Hapus
                    </Button>
                  )}
                </div>

                {data.logoUrl ? (
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-card border border-border shadow-xs">
                    <img
                      src={data.logoUrl}
                      alt="Logo Apotek"
                      className="h-12 w-auto max-w-[120px] object-contain rounded border border-border/60 bg-white p-1"
                    />
                    <div className="space-y-1 text-xs">
                      <span className="font-semibold text-foreground block">Logo Apotek Aktif</span>
                      <label className="text-[11px] text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer inline-flex items-center gap-1">
                        <Upload className="size-3" />
                        Ganti Berkas Logo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleLogoUpload}
                        />
                      </label>
                    </div>
                  </div>
                ) : (
                  <label className="border border-dashed border-border rounded-lg p-5 flex flex-col items-center justify-center gap-1.5 cursor-pointer hover:border-emerald-600 transition-colors bg-card shadow-2xs">
                    <Upload className="size-5 text-muted-foreground" />
                    <span className="text-xs font-semibold text-foreground">Pilih Berkas Logo Apotek</span>
                    <span className="text-[10px] text-muted-foreground">Klik untuk mengunggah gambar logo dari perangkat</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                  </label>
                )}
                {logoError && (
                  <p className="text-xs text-destructive font-medium pt-1">{logoError}</p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between py-2 border-t border-border/50">
              <div className="space-y-0.5 pr-4">
                <label className="text-sm font-medium text-foreground">Otomatis Cetak Struk Setelah Pembayaran Sukses</label>
                <p className="text-xs text-muted-foreground">
                  Langsung mengirimkan perintah cetak ke mesin printer thermal kasir tanpa menampilkan jendela pop-up konfirmasi cetak.
                </p>
              </div>
              <Switch
                checked={data.autoPrintReceipt}
                onCheckedChange={(val) => onChange("autoPrintReceipt", val)}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <ReceiptText className="size-4 text-emerald-600" />
              Teks Header & Footer Struk
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">Judul Baris Utama (Nama Toko Struk)</label>
                <span className="text-[11px] text-muted-foreground">
                  {data.headerLine ? "Kustom" : (companyName ? "Otomatis dari Profil Apotek" : "Belum Diatur")}
                </span>
              </div>
              <Input
                value={data.headerLine}
                onChange={(e) => onChange("headerLine", e.target.value)}
                placeholder={companyName ? `Otomatis: ${companyName}` : "Nama Apotek Belum Diatur"}
                className="bg-white dark:bg-card text-sm font-semibold uppercase"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Teks Header Tambahan (Alamat, SIA, SIPA Apoteker)
              </label>
              <Textarea
                value={data.headerText}
                onChange={(e) => onChange("headerText", e.target.value)}
                placeholder="Jl. Pemuda No. 88, Rawamangun&#10;SIA: 503/...&#10;SIPA: apt. ..."
                rows={4}
                className="bg-white dark:bg-card text-sm font-mono resize-none leading-relaxed"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Teks Footer (Klausul Retur & Ucapan Pelanggan)
              </label>
              <Textarea
                value={data.footerText}
                onChange={(e) => onChange("footerText", e.target.value)}
                placeholder="Obat yang dibeli tidak dapat ditukar/dikembalikan...&#10;Terima kasih, semoga lekas sembuh!"
                rows={3}
                className="bg-white dark:bg-card text-sm font-mono resize-none leading-relaxed"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pratinjau Struk Thermal Nyata (5 Kolom) */}
      <div className="lg:col-span-5">
        <Card className="border-border bg-card sticky top-20">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Eye className="size-4 text-emerald-600" />
              Pratinjau Kertas Struk Thermal ({data.paperSize})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex justify-center bg-white dark:bg-card border-t border-border/60">
            <div
              className={`w-full max-w-[340px] bg-white text-slate-900 shadow-sm border border-slate-300 p-4 font-mono text-xs rounded-sm space-y-3 leading-tight ${
                data.paperSize === "58mm" ? "max-w-[260px] text-[11px]" : ""
              }`}
            >
              {/* Header */}
              <div className="text-center space-y-1 border-b border-dashed border-slate-400 pb-2">
                {data.showLogo && (
                  data.logoUrl ? (
                    <div className="flex justify-center pb-1">
                      <img
                        src={data.logoUrl}
                        alt="Logo"
                        className="h-10 max-w-[120px] object-contain filter grayscale contrast-125"
                      />
                    </div>
                  ) : (
                    <div className="text-xs font-bold tracking-wider text-slate-700 pb-1">
                      [ LOGO APOTEK ]
                    </div>
                  )
                )}
                <div className="font-bold text-sm uppercase">
                  {data.headerLine?.trim() || companyName?.trim() || "[NAMA APOTEK BELUM DIATUR]"}
                </div>
                <div className="whitespace-pre-line text-slate-600 text-[10px]">
                  {data.headerText}
                </div>
              </div>

              {/* Info Transaksi Contoh */}
              <div className="text-[10px] space-y-0.5 text-slate-600">
                <div className="flex justify-between">
                  <span>No: POS/2026/10/0042</span>
                  <span>14:30</span>
                </div>
                <div className="flex justify-between">
                  <span>Kasir: Siti Rahma (AA)</span>
                  <span>06/10/2026</span>
                </div>
              </div>

              {/* Item Contoh */}
              <div className="border-t border-b border-dashed border-slate-400 py-2 space-y-1.5">
                <div className="space-y-0.5">
                  <div className="flex justify-between font-semibold">
                    <span>Paracetamol 500mg</span>
                    <span>Rp 12.000</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>1 Strip x Rp 12.000</span>
                    <span>Batch: B-2026</span>
                  </div>
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between font-semibold">
                    <span>Amoxicillin 500mg</span>
                    <span>Rp 28.500</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>1 Strip x Rp 28.500</span>
                    <span>Batch: AMX-09</span>
                  </div>
                </div>
              </div>

              {/* Total & Pembulatan */}
              <div className="space-y-1 pt-1 text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>Rp 40.500</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>PPN (11% Termasuk):</span>
                  <span>Rp 4.013</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Pembulatan Tunai:</span>
                  <span>Rp 0</span>
                </div>
                <div className="flex justify-between font-bold text-sm border-t border-dashed border-slate-400 pt-1">
                  <span>TOTAL:</span>
                  <span>Rp 40.500</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[10px] pt-0.5">
                  <span>Tunai Diterima:</span>
                  <span>Rp 50.000</span>
                </div>
                <div className="flex justify-between text-slate-600 text-[10px]">
                  <span>Kembalian:</span>
                  <span>Rp 9.500</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center border-t border-dashed border-slate-400 pt-2 text-[10px] whitespace-pre-line text-slate-600">
                {data.footerText}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

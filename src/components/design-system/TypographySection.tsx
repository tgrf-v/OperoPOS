import { Type } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function TypographySection() {
  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Type className="size-4 text-foreground" />
          <CardTitle>Tipografi & Skala Teks</CardTitle>
        </div>
        <CardDescription>
          Skala hierarki tipografi berbasis Geist Sans dengan keterbacaan tinggi untuk modul Backoffice & POS.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-3 gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Heading 1 (24px / Bold)
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Judul utama halaman modul dan dashboard operasional
            </p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">text-2xl font-bold</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-3 gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-foreground">
              Heading 2 (20px / Semibold)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Subjudul section dan judul kartu metrik data
            </p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">text-xl font-semibold</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-3 gap-2">
          <div>
            <h3 className="text-base font-medium text-foreground">
              Heading 3 (16px / Medium)
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Label kelompok form dan judul dialog modal
            </p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">text-base font-medium</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-border pb-3 gap-2">
          <div>
            <p className="text-sm text-foreground">
              Body Regular (14px / Regular) - Teks standar untuk deskripsi, isi tabel transaksi kasir, dan formulir data obat apotek.
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Keterbacaan optimal untuk staf farmasi di kasir maupun staf gudang
            </p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">text-sm text-foreground</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <div className="font-mono text-xs bg-muted/60 px-2 py-1 rounded border border-border inline-block text-foreground">
              INV/2026/10/0042 - NUMERIC(16, 2) = Rp 145.000,00
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Font Monospace untuk nomor faktur, kode SKU barcode obat, nominal harga, dan log transaksi
            </p>
          </div>
          <span className="font-mono text-xs text-muted-foreground">font-mono text-xs</span>
        </div>
      </CardContent>
    </Card>
  )
}

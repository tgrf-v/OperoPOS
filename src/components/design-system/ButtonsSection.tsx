import { MousePointerClick, Plus, Printer, Trash2, ArrowRight, Check, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function ButtonsSection() {
  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <MousePointerClick className="size-4 text-foreground" />
          <CardTitle>Tombol & Kontrol Aksi (Buttons)</CardTitle>
        </div>
        <CardDescription>
          Varian tombol solid monochromatic untuk aksi checkout kasir, konfirmasi dokumen, dan navigasi modul.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Varian Utama
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="default">
              <Plus data-icon="inline-start" />
              Transaksi Baru
            </Button>

            <Button variant="secondary">
              <Printer data-icon="inline-start" />
              Cetak Struk
            </Button>

            <Button variant="outline">
              <RefreshCw data-icon="inline-start" />
              Sinkronisasi
            </Button>

            <Button variant="ghost">
              Batal
            </Button>

            <Button variant="destructive">
              <Trash2 data-icon="inline-start" />
              Hapus Item
            </Button>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Ukuran Tombol (Sizes)
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="sm">
              Kecil (sm)
            </Button>
            <Button size="default">
              Standar (default)
            </Button>
            <Button size="lg">
              Besar (lg - Layar Sentuh POS)
              <ArrowRight data-icon="inline-end" />
            </Button>
            <Button size="icon" variant="outline" aria-label="Konfirmasi">
              <Check className="size-4" />
            </Button>
            <Button size="icon" variant="destructive" aria-label="Hapus">
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Kombinasi Status Transaksi POS
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="default" className="min-w-[140px] justify-between">
              <span>Bayar Tunai</span>
              <span className="font-mono text-xs font-normal opacity-80">F12</span>
            </Button>
            <Button variant="secondary" className="min-w-[140px] justify-between">
              <span>Kartu / QRIS</span>
              <span className="font-mono text-xs font-normal opacity-80">F11</span>
            </Button>
            <Button variant="outline" className="min-w-[140px] justify-between">
              <span>Tahan Antrean</span>
              <span className="font-mono text-xs font-normal opacity-80">F8</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

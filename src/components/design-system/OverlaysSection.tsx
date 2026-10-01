import { Layers, ShieldAlert, ShoppingBag, CreditCard, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function OverlaysSection() {
  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-foreground" />
          <CardTitle>Overlay, Dialog Modal & Panel Samping (Sheets)</CardTitle>
        </div>
        <CardDescription>
          Komponen pelapisan (*layering*) untuk konfirmasi checkout, penutupan sesi kasir, dan peninjauan keranjang belanja.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* Dialog Modal Demo */}
          <Dialog>
            <DialogTrigger render={<Button variant="default" />}>
              <CreditCard data-icon="inline-start" />
              Buka Modal Konfirmasi Bayar
            </DialogTrigger>
            <DialogContent className="border-border">
              <DialogHeader>
                <DialogTitle>Konfirmasi Pembayaran Kasir</DialogTitle>
                <DialogDescription>
                  Verifikasi total nilai transaksi belanja sebelum menerbitkan struk fisik dan membuka laci kas.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2 text-xs">
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Nomor Transaksi</span>
                  <span className="font-mono font-semibold text-foreground">POS/01/20261001-0001</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Metode Pembayaran</span>
                  <span className="font-medium text-foreground">Tunai (Cash IDR)</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Total Tagihan</span>
                  <span className="font-mono font-semibold text-foreground">Rp 90.500</span>
                </div>
                <div className="flex justify-between border-b border-border pb-2">
                  <span className="text-muted-foreground">Uang Diterima</span>
                  <span className="font-mono font-semibold text-foreground">Rp 100.000</span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold">
                  <span className="text-foreground">Kembalian (Change)</span>
                  <span className="font-mono text-foreground">Rp 9.500</span>
                </div>
              </div>

              <DialogFooter>
                <Button variant="default" className="w-full sm:w-auto">
                  <CheckCircle2 data-icon="inline-start" />
                  Selesaikan & Cetak Struk
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Sheet Drawer Demo */}
          <Sheet>
            <SheetTrigger render={<Button variant="outline" />}>
              <ShoppingBag data-icon="inline-start" />
              Buka Panel Keranjang Kasir (Sheet)
            </SheetTrigger>
            <SheetContent side="right" className="border-border">
              <SheetHeader>
                <SheetTitle>Antrean Keranjang Kasir #1</SheetTitle>
                <SheetDescription>
                  Daftar item belanja pelanggan yang sedang diproses pada terminal ini.
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-3 py-4 text-xs">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <div>
                    <div className="font-medium text-foreground">Paracetamol 500mg Tablet</div>
                    <div className="text-muted-foreground">2 Strip x Rp 6.500</div>
                  </div>
                  <div className="font-mono font-semibold text-foreground">Rp 13.000</div>
                </div>

                <div className="flex items-center justify-between border-b border-border pb-2">
                  <div>
                    <div className="font-medium text-foreground">Amoxicillin 500mg Kapsul</div>
                    <div className="text-muted-foreground">1 Strip x Rp 18.000</div>
                  </div>
                  <div className="font-mono font-semibold text-foreground">Rp 18.000</div>
                </div>

                <div className="flex items-center justify-between border-b border-border pb-2">
                  <div>
                    <div className="font-medium text-foreground">Vitamin C 500mg Botol</div>
                    <div className="text-muted-foreground">1 Botol x Rp 45.000</div>
                  </div>
                  <div className="font-mono font-semibold text-foreground">Rp 45.000</div>
                </div>
              </div>

              <SheetFooter>
                <div className="w-full space-y-3">
                  <div className="flex justify-between text-sm font-semibold border-t border-border pt-3">
                    <span>Total Pembayaran</span>
                    <span className="font-mono">Rp 76.000</span>
                  </div>
                  <Button variant="default" className="w-full">
                    Lanjut ke Pembayaran
                  </Button>
                </div>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>

        <div className="border-t border-border pt-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Notifikasi Peringatan (Alert Callouts)
          </div>
          <div className="space-y-3">
            <Alert className="border-border bg-muted/30">
              <ShieldAlert className="size-4 text-foreground" />
              <AlertTitle>Perhatian Validasi 3-Way Matching</AlertTitle>
              <AlertDescription>
                Tagihan vendor nomor INV-VD-902 tidak dapat disetujui karena kuantitas penagihan melebihi jumlah barang yang diverifikasi diterima oleh tim gudang.
              </AlertDescription>
            </Alert>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

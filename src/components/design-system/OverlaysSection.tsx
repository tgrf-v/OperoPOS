import { Layers, ShieldAlert, ShoppingBag, CreditCard, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  SideDrawer,
  ActionModal,
  AlertBanner,
  KeyValueRow,
  OrderItemRow,
} from "@/components/common"

export function OverlaysSection() {
  const cartItems = [
    {
      id: "1",
      title: "Paracetamol 500mg Tablet",
      subtitle: "2 Strip x Rp 6.500",
      price: 13000,
    },
    {
      id: "2",
      title: "Amoxicillin 500mg Kapsul",
      subtitle: "1 Strip x Rp 18.000",
      price: 18000,
    },
    {
      id: "3",
      title: "Vitamin C 500mg Botol",
      subtitle: "1 Botol x Rp 45.000",
      price: 45000,
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Layers className="size-4 text-foreground" />
          <CardTitle>Overlay, Dialog Modal & Panel Samping (Sheets)</CardTitle>
        </div>
        <CardDescription>
          Komponen pelapisan (layering) untuk konfirmasi checkout, penutupan sesi kasir, dan peninjauan keranjang belanja.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-wrap items-center gap-4">
          {/* Reusable ActionModal Demo */}
          <ActionModal
            trigger={
              <Button variant="default">
                <CreditCard data-icon="inline-start" />
                Buka Modal Konfirmasi Bayar
              </Button>
            }
            title="Konfirmasi Pembayaran Kasir"
            description="Verifikasi total nilai transaksi belanja sebelum menerbitkan struk fisik dan membuka laci kas."
            confirmLabel="Selesaikan & Cetak Struk"
            confirmIcon={<CheckCircle2 data-icon="inline-start" className="size-4 mr-1.5" />}
            onConfirm={() => {}}
          >
            <div className="space-y-1">
              <KeyValueRow label="Nomor Transaksi" value="POS/01/20261001-0001" isMono />
              <KeyValueRow label="Metode Pembayaran" value="Tunai (Cash IDR)" />
              <KeyValueRow label="Total Tagihan" value="Rp 90.500" isMono />
              <KeyValueRow label="Uang Diterima" value="Rp 100.000" isMono />
              <KeyValueRow label="Kembalian (Change)" value="Rp 9.500" isTotal isMono />
            </div>
          </ActionModal>

          {/* Reusable SideDrawer Demo */}
          <SideDrawer
            trigger={
              <Button variant="outline">
                <ShoppingBag data-icon="inline-start" />
                Buka Panel Keranjang Kasir (Sheet)
              </Button>
            }
            title="Antrean Keranjang Kasir #1"
            description="Daftar item belanja pelanggan yang sedang diproses pada terminal ini."
            footer={
              <div className="w-full space-y-3">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span className="text-foreground">Total Pembayaran</span>
                  <span className="font-mono text-base text-foreground">Rp 76.000</span>
                </div>
                <Button variant="default" className="w-full">
                  Lanjut ke Pembayaran
                </Button>
              </div>
            }
          >
            <div className="flex flex-col">
              {cartItems.map((item) => (
                <OrderItemRow
                  key={item.id}
                  title={item.title}
                  subtitle={item.subtitle}
                  price={item.price}
                />
              ))}
            </div>
          </SideDrawer>
        </div>

        <div className="border-t border-border pt-4">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Notifikasi Peringatan (Alert Callouts)
          </div>
          <div className="space-y-3">
            <AlertBanner
              variant="default"
              icon={ShieldAlert}
              title="Perhatian Validasi 3-Way Matching"
              description="Tagihan vendor nomor INV-VD-902 tidak dapat disetujui karena kuantitas penagihan melebihi jumlah barang yang diverifikasi diterima oleh tim gudang."
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

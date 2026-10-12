import { Lock, Percent, CheckSquare } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FormSelect } from "@/components/common"
import type { PharmacySettings } from "@/services"

interface PurchasingTabProps {
  data: PharmacySettings["purchasing"]
  onChange: <K extends keyof PharmacySettings["purchasing"]>(
    field: K,
    value: PharmacySettings["purchasing"][K]
  ) => void
}

export function PurchasingTab({ data, onChange }: PurchasingTabProps) {
  return (
    <div className="space-y-6">
      {/* 3-Way Matching & Kontrol Faktur */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <CheckSquare className="size-4 text-emerald-600" />
            Kebijakan Tagihan Pembelian (3-Way Matching)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Aktifkan Kebijakan 3-Way Matching</label>
              <p className="text-xs text-muted-foreground">
                Memastikan apotek hanya membayar tagihan PBF jika barang fisik sudah benar-benar diterima di gudang apotek.
              </p>
            </div>
            <Switch
              checked={data.threeWayMatching}
              onCheckedChange={(val) => onChange("threeWayMatching", val)}
            />
          </div>

          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-medium text-foreground">Dasar Pembuatan Tagihan Faktur PBF</label>
            <FormSelect
              value={data.vendorBillControlPolicy}
              onValueChange={(val) =>
                onChange("vendorBillControlPolicy", val as "received_quantities" | "ordered_quantities")
              }
              options={[
                { value: "received_quantities", label: "Berdasarkan Kuantitas Diterima" },
                { value: "ordered_quantities", label: "Berdasarkan Kuantitas Dipesan" },
              ]}
              placeholder="Pilih kebijakan kontrol"
              className="bg-white dark:bg-card"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Cetak Kalimat Terbilang pada Faktur Tagihan</label>
              <p className="text-xs text-muted-foreground">
                Menuliskan nominal total pembayaran secara otomatis dalam bentuk kalimat huruf rupiah resmi pada dokumen faktur tagihan.
              </p>
            </div>
            <Switch
              checked={data.displayAmountInWords}
              onCheckedChange={(val) => onChange("displayAmountInWords", val)}
            />
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Pembayaran Tagihan Massal Sekaligus (Batch Payment)</label>
              <p className="text-xs text-muted-foreground">
                Mengizinkan konfirmasi pelunasan beberapa faktur dari distributor PBF yang sama dalam satu kali pencatatan kas atau bank.
              </p>
            </div>
            <Switch
              checked={data.batchVendorPayments}
              onCheckedChange={(val) => onChange("batchVendorPayments", val)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Kontrol & Otorisasi Surat Pesanan (PO) */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Lock className="size-4 text-emerald-600" />
            Integritas & Otorisasi Surat Pesanan (PO)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Kunci Otomatis PO Terkonfirmasi</label>
              <p className="text-xs text-muted-foreground">
                Mencegah perubahan harga atau kuantitas obat setelah Surat Pesanan disahkan dan dikirimkan ke PBF.
              </p>
            </div>
            <Switch
              checked={data.lockConfirmedPo}
              onCheckedChange={(val) => onChange("lockConfirmedPo", val)}
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Wajibkan Persetujuan Bertingkat (Double Validation)</label>
              <p className="text-xs text-muted-foreground">
                Pesanan bernilai besar memerlukan persetujuan Apoteker Penanggung Jawab / Pemilik Sarana Apotek sebelum diterbitkan.
              </p>
            </div>
            <Switch
              checked={data.poApprovalRequired}
              onCheckedChange={(val) => onChange("poApprovalRequired", val)}
            />
          </div>

          {data.poApprovalRequired && (
            <div className="space-y-2 pt-2.5">
              <label className="text-xs font-medium text-foreground block">
                Batas Minimal Nilai Pesanan untuk Persetujuan
              </label>
              <div className="relative max-w-xs">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground select-none pointer-events-none">
                  Rp
                </span>
                <Input
                  type="number"
                  value={data.poApprovalLimit || ""}
                  onChange={(e) => onChange("poApprovalLimit", Number(e.target.value) || 0)}
                  placeholder="5000000"
                  className="pl-9 bg-white dark:bg-card text-xs sm:text-sm font-mono h-9"
                />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Pesanan di atas nilai ini akan memerlukan persetujuan Apoteker atau Owner sebelum diterbitkan ke PBF.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Standar Perpajakan PPN */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Percent className="size-4 text-emerald-600" />
            Standar Tarif Pajak Pertambahan Nilai (PPN)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Tarif Pajak Penjualan Default (%)</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={data.defaultSalesTaxRate}
                  onChange={(e) => onChange("defaultSalesTaxRate", Number(e.target.value) || 0)}
                  className="bg-white dark:bg-card text-sm font-mono w-28"
                />
                <span className="text-xs text-muted-foreground">% (Standar Indonesia PPN 11%)</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Tarif Pajak Pembelian Default (%)</label>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={data.defaultPurchaseTaxRate}
                  onChange={(e) => onChange("defaultPurchaseTaxRate", Number(e.target.value) || 0)}
                  className="bg-white dark:bg-card text-sm font-mono w-28"
                />
                <span className="text-xs text-muted-foreground">% (PPN Masukan 11%)</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between py-2 border-t border-border/50">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Harga Jual Etalase Sudah Termasuk PPN (Tax-Included)</label>
              <p className="text-xs text-muted-foreground">
                Harga yang tercantum pada label obat adalah harga final yang dibayar pasien. Pajak dihitung terpisah secara otomatis di latar belakang.
              </p>
            </div>
            <Switch
              checked={data.taxIncludedInPrice}
              onCheckedChange={(val) => onChange("taxIncludedInPrice", val)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

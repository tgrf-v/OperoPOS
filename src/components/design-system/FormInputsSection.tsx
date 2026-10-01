import { SlidersHorizontal, Barcode, DollarSign } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function FormInputsSection() {
  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-foreground" />
          <CardTitle>Formulir & Kontrol Masukan (Form Controls)</CardTitle>
        </div>
        <CardDescription>
          Komponen interaktif non-native berbasis shadcn UI / Base UI dengan standar aksesibilitas keyboard penuh.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Nama Produk / Obat Farmasi
            </label>
            <Input
              placeholder="Contoh: Paracetamol 500mg Tablet"
              className="bg-background border-border"
            />
            <span className="text-[11px] text-muted-foreground">
              Wajib diisi sesuai dengan nama resmi dari distributor BPOM.
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Kategori Farmasi
            </label>
            <Select defaultValue="obat-bebas">
              <SelectTrigger className="w-full bg-background border-border">
                <SelectValue placeholder="Pilih Kategori Obat" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="obat-bebas">Obat Bebas (Hijau)</SelectItem>
                  <SelectItem value="obat-bebas-terbatas">Obat Bebas Terbatas (Biru)</SelectItem>
                  <SelectItem value="obat-keras">Obat Keras / Resep (Merah - K)</SelectItem>
                  <SelectItem value="suplemen">Suplemen & Vitamin</SelectItem>
                  <SelectItem value="alat-kesehatan">Alat Kesehatan Medis</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <span className="text-[11px] text-muted-foreground">
              Komponen pengganti select native untuk keamanan tipe data.
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Kode Barcode / EAN-13
            </label>
            <div className="relative">
              <Barcode className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="8991234567890"
                className="pl-8 font-mono text-xs bg-background border-border"
              />
            </div>
            <span className="text-[11px] text-muted-foreground">
              Terintegrasi dengan pemindai barcode scanner kasir POS.
            </span>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Harga Satuan Jual (IDR)
            </label>
            <div className="relative">
              <DollarSign className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input
                placeholder="15000"
                type="number"
                className="pl-8 font-mono text-xs bg-background border-border"
              />
            </div>
            <span className="text-[11px] text-muted-foreground">
              Disimpan sebagai tipe numerik presisi NUMERIC(16, 2).
            </span>
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-4">
          <label className="text-xs font-medium text-foreground">
            Instruksi Dosis & Catatan Tambahan
          </label>
          <Textarea
            placeholder="Minum sesudah makan 3 kali sehari 1 tablet..."
            className="bg-background border-border min-h-[70px] text-xs resize-y"
          />
        </div>

        <div className="border-t border-border pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-border p-3 bg-muted/20">
            <Checkbox id="available-in-pos" defaultChecked />
            <div className="space-y-0.5">
              <label
                htmlFor="available-in-pos"
                className="text-xs font-medium text-foreground cursor-pointer"
              >
                Tersedia di Kasir POS
              </label>
              <p className="text-[11px] text-muted-foreground">
                Tampilkan item ini di layar katalog kasir gerai fisik.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3 bg-muted/20">
            <div className="space-y-0.5">
              <label className="text-xs font-medium text-foreground">
                Status Master Aktif
              </label>
              <p className="text-[11px] text-muted-foreground">
                Nonaktifkan untuk menghentikan pengadaan baru.
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

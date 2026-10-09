import * as React from "react"
import { Building2, FileText, Phone, Mail, MapPin, UserCheck, FileSpreadsheet, Upload, Trash2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { PharmacySettings } from "@/services"

interface CompanyTabProps {
  data: PharmacySettings["company"]
  onChange: <K extends keyof PharmacySettings["company"]>(
    field: K,
    value: PharmacySettings["company"][K]
  ) => void
}

export function CompanyTab({ data, onChange }: CompanyTabProps) {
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
    <div className="space-y-6">
      {/* Kartu Profil Legalitas Apotek */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Building2 className="size-4 text-emerald-600" />
            Identitas & Perizinan Apotek
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Logo Apotek */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-semibold text-foreground">Logo Resmi Apotek</label>
                <p className="text-[11px] text-muted-foreground">
                  Format PNG, JPG, SVG, WebP (Maks. 2MB). Digunakan pada kop surat cetak PO, faktur, dan struk thermal.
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
                  className="h-14 w-auto max-w-[140px] object-contain rounded border border-border/60 bg-white p-1"
                />
                <div className="space-y-1 text-xs">
                  <span className="font-semibold text-foreground block">Logo Apotek Terpasang</span>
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
                <span className="text-[10px] text-muted-foreground">Klik untuk mengunggah gambar logo</span>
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Nama Apotek (Merk Dagang)</label>
              <Input
                value={data.name}
                onChange={(e) => onChange("name", e.target.value)}
                placeholder="Contoh: Apotek Opero Sehat"
                className="bg-white dark:bg-card text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Nama Badan Hukum / Perusahaan</label>
              <Input
                value={data.legalName}
                onChange={(e) => onChange("legalName", e.target.value)}
                placeholder="Contoh: PT Opero Medika Nusantara"
                className="bg-white dark:bg-card text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Nomor Surat Izin Apotek (SIA)</label>
              <div className="relative">
                <FileText className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.licenseNumberSIA}
                  onChange={(e) => onChange("licenseNumberSIA", e.target.value)}
                  placeholder="SIA.503/442.1/..."
                  className="pl-9 bg-white dark:bg-card text-sm font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">NPWP Badan / Usaha</label>
              <Input
                value={data.npwp}
                onChange={(e) => onChange("npwp", e.target.value)}
                placeholder="84.219.458.2-005.000"
                className="bg-white dark:bg-card text-sm font-mono"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kartu Penanggung Jawab Teknis Kefarmasian */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <UserCheck className="size-4 text-emerald-600" />
            Apoteker Penanggung Jawab (APA)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Nama Lengkap & Gelar Apoteker</label>
              <Input
                value={data.pharmacistName}
                onChange={(e) => onChange("pharmacistName", e.target.value)}
                placeholder="apt. Nama Apoteker, S.Farm"
                className="bg-white dark:bg-card text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Nomor SIPA Apoteker</label>
              <div className="relative">
                <FileText className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.pharmacistSIPA}
                  onChange={(e) => onChange("pharmacistSIPA", e.target.value)}
                  placeholder="SIPA.19940812/STRA-..."
                  className="pl-9 bg-white dark:bg-card text-sm font-mono"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kartu Kontak & Alamat Operasional */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <MapPin className="size-4 text-emerald-600" />
            Alamat & Kontak Operasional
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">Alamat Lengkap</label>
            <Textarea
              value={data.address}
              onChange={(e) => onChange("address", e.target.value)}
              placeholder="Jalan, RT/RW, Kelurahan, Kecamatan"
              rows={2}
              className="bg-white dark:bg-card text-sm resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Kota / Kabupaten</label>
              <Input
                value={data.city}
                onChange={(e) => onChange("city", e.target.value)}
                placeholder="Jakarta Timur"
                className="bg-white dark:bg-card text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Kode Pos</label>
              <Input
                value={data.postalCode}
                onChange={(e) => onChange("postalCode", e.target.value)}
                placeholder="13220"
                className="bg-white dark:bg-card text-sm font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Nomor Telepon / WhatsApp</label>
              <div className="relative">
                <Phone className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.phone}
                  onChange={(e) => onChange("phone", e.target.value)}
                  placeholder="0812-3456-7890"
                  className="pl-9 bg-white dark:bg-card text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">Email Resmi Apotek</label>
              <div className="relative">
                <Mail className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  value={data.email}
                  onChange={(e) => onChange("email", e.target.value)}
                  placeholder="apotek@email.com"
                  className="pl-9 bg-white dark:bg-card text-sm"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Impor & Ekspor Data Master */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <FileSpreadsheet className="size-4 text-emerald-600" />
            Alat Impor & Ekspor Data Master
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div className="space-y-0.5 pr-4">
              <label className="text-sm font-medium text-foreground">Izinkan Akses Impor & Ekspor Format Excel</label>
              <p className="text-xs text-muted-foreground">
                Menampilkan fasilitas unggah dan unduh berkas spreadsheet massal untuk data master obat dan kontak supplier di seluruh modul terkait.
              </p>
            </div>
            <Switch
              checked={data.allowExcelImportExport}
              onCheckedChange={(val) => onChange("allowExcelImportExport", val)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

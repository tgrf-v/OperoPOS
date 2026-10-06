import { Building2, FileText, Phone, Mail, MapPin, UserCheck, FileSpreadsheet } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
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

import { Palette } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export function ColorPaletteSection() {
  const swatches = [
    {
      name: "Background",
      token: "--background",
      className: "bg-background border-border",
      hex: "#ffffff",
      description: "Latar belakang kanvas utama",
    },
    {
      name: "Foreground",
      token: "--foreground",
      className: "bg-foreground text-background",
      hex: "#09090b",
      description: "Warna teks primer & elemen kontras tinggi",
    },
    {
      name: "Card & Popover",
      token: "--card",
      className: "bg-card border-border",
      hex: "#ffffff",
      description: "Permukaan kartu kontainer dan popover",
    },
    {
      name: "Primary (Brand Emerald)",
      token: "--primary",
      className: "bg-primary text-primary-foreground",
      hex: "#16a34a",
      description: "Aksi utama, tombol CTA, dan identitas brand logo OperoPOS",
    },
    {
      name: "Secondary",
      token: "--secondary",
      className: "bg-secondary text-secondary-foreground border-border",
      hex: "#f4f4f5",
      description: "Aksi alternatif dan latar sekunder",
    },
    {
      name: "Muted",
      token: "--muted",
      className: "bg-muted text-muted-foreground",
      hex: "#f4f4f5",
      description: "Latar belakang redup dan teks pendukung",
    },
    {
      name: "Border",
      token: "--border",
      className: "bg-border text-foreground",
      hex: "#e4e4e7",
      description: "Garis pembatas solid dan separator",
    },
    {
      name: "Destructive",
      token: "--destructive",
      className: "bg-destructive text-destructive-foreground",
      hex: "#7f1d1d",
      description: "Aksi destruktif, peringatan kritis, dan error",
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Palette className="size-4 text-primary" />
          <CardTitle>Palet Warna OperoPOS</CardTitle>
        </div>
        <CardDescription>
          Sistem token warna berbasis solid oklch dengan aksen hijau emerald brand logo dan kontras netral slate.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {swatches.map((swatch) => (
            <div
              key={swatch.token}
              className="flex flex-col gap-2 rounded-lg border border-border p-3 bg-card"
            >
              <div
                className={`h-14 w-full rounded-md border flex items-end p-2 text-xs font-mono font-medium ${swatch.className}`}
              >
                {swatch.hex}
              </div>
              <div>
                <div className="text-xs font-semibold text-foreground">
                  {swatch.name}
                </div>
                <div className="text-[11px] font-mono text-muted-foreground">
                  {swatch.token}
                </div>
                <div className="text-[11px] text-muted-foreground mt-1 line-clamp-1">
                  {swatch.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

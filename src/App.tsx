import { Header } from "@/components/layout/Header"
import { ModulesOverviewSection } from "@/components/design-system/ModulesOverviewSection"
import { ColorPaletteSection } from "@/components/design-system/ColorPaletteSection"
import { TypographySection } from "@/components/design-system/TypographySection"
import { ButtonsSection } from "@/components/design-system/ButtonsSection"
import { FormInputsSection } from "@/components/design-system/FormInputsSection"
import { DataTableSection } from "@/components/design-system/DataTableSection"
import { OverlaysSection } from "@/components/design-system/OverlaysSection"
import { ContentRendererSection } from "@/components/design-system/ContentRendererSection"
import { Pill, CheckCircle2 } from "lucide-react"

export function App() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <Header />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Judul Utama - Bersih tanpa badge di atas heading sesuai aturan */}
        <div className="border-b border-border pb-6">
          <div className="flex items-center gap-2 mb-2">
            <Pill className="size-6 text-foreground" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              PosApotek Design System
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
            Spesifikasi komponen antarmuka terstandarisasi untuk modul Backoffice ERP dan Point of Sale (POS) Kasir Ritel Apotek. Dibangun menggunakan arsitektur Monochromatic solid (hitam, putih, abu-abu), komponen shadcn/ui dengan fondasi Base UI, TanStack Table, TanStack Markdown AST renderer, serta persiapan koneksi Supabase.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-4 text-xs font-mono text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-foreground" />
              Tailwind CSS v4
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-foreground" />
              Base UI & shadcn
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-foreground" />
              TanStack Table
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-foreground" />
              Supabase Ready
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5 text-foreground" />
              Monochromatic Solid Theme
            </span>
          </div>
        </div>

        {/* 1. Pemetaan 7 Modul PRD */}
        <ModulesOverviewSection />

        {/* 2. Palet Warna Monochromatic */}
        <ColorPaletteSection />

        {/* 3. Tipografi */}
        <TypographySection />

        {/* 4. Tombol & Aksi */}
        <ButtonsSection />

        {/* 5. Formulir & Kontrol Non-Native */}
        <FormInputsSection />

        {/* 6. TanStack Data Table */}
        <DataTableSection />

        {/* 7. Dialog & Overlays */}
        <OverlaysSection />

        {/* 8. Renderer Konten Teknis (Markdown AST) */}
        <ContentRendererSection />
      </main>

      <footer className="border-t border-border bg-card mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-3">
          <div>
            PosApotek Business Suite &mdash; Sistem Manajemen Farmasi & Kasir Ritel
          </div>
          <div className="font-mono">
            React 19 &bull; Vite &bull; shadcn &bull; TanStack &bull; Supabase
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App

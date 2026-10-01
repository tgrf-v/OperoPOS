import { ModulesOverviewSection } from "@/components/design-system/ModulesOverviewSection"
import { ColorPaletteSection } from "@/components/design-system/ColorPaletteSection"
import { TypographySection } from "@/components/design-system/TypographySection"
import { ButtonsSection } from "@/components/design-system/ButtonsSection"
import { FormInputsSection } from "@/components/design-system/FormInputsSection"
import { DataTableSection } from "@/components/design-system/DataTableSection"
import { OverlaysSection } from "@/components/design-system/OverlaysSection"
import { ContentRendererSection } from "@/components/design-system/ContentRendererSection"
import { OperoIcon } from "@/components/common"
import { CheckCircle2 } from "lucide-react"

export function DesignSystemModule() {
  return (
    <div className="space-y-8">
      {/* Header Showcase */}
      <div className="border-b border-border pb-6">
        <div className="flex items-center gap-2.5 mb-2">
          <OperoIcon size={28} />
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            OperoPOS Design System & AST Technical Content
          </h2>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl leading-relaxed">
          Spesifikasi komponen antarmuka terstandarisasi untuk modul Backoffice ERP dan Point of Sale (POS) Kasir Ritel Apotek. Dibangun menggunakan arsitektur Monochromatic solid (hitam, putih, abu-abu) dengan aksen hijau zamrud OperoPOS, komponen shadcn/ui dengan fondasi Base UI, TanStack Table, TanStack Markdown AST renderer, serta persiapan koneksi Supabase.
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
            TanStack Table Resizable
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-foreground" />
            Supabase Ready
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            OperoPOS Emerald Accent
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
    </div>
  )
}

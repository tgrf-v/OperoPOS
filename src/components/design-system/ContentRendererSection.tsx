import { FileCode } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { MarkdownRenderer } from "@/components/common/MarkdownRenderer"

const sampleMarkdown = `### Arsitektur Dokumen AST TanStack Markdown

Komponen ini memproses konten teknis menjadi model dokumen AST (*Abstract Syntax Tree*) serializable yang tahan lama (*durable*). Renderer mengurai pohon sintaks secara deterministik tanpa membawa *incremental state* yang kotor di antara akumulasi respons streaming.

\`\`\`typescript
import { createClient } from '@supabase/supabase-js'

// Inisialisasi klien Supabase terisolasi
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

// Kueri produk farmasi dengan proteksi ACID
export async function getPharmacyStock(productId: number) {
  const { data, error } = await supabase
    .from('stock_quants')
    .select('product_id, quantity_on_hand, quantity_reserved')
    .eq('product_id', productId)
    .single()
    
  if (error) throw error
  return data
}
\`\`\`

> **Prinsip Keamanan Data**: Validasi 3-Way Matching membatasi draf tagihan vendor agar tidak melebihi kuantitas aktual yang diterima gudang.

1. Pengadaan terkonfirmasi menerbitkan surat jalan masuk ke lokasi internal.
2. Kasir POS memproses transaksi lokal dan menyimpan antrean transaksi di IndexedDB.
3. Sinkronisasi batch mengirim pesanan dengan Idempotency Key berbasis UUIDv7.
`

export function ContentRendererSection() {
  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileCode className="size-4 text-foreground" />
          <CardTitle>Renderer Konten Teknis (TanStack Markdown AST)</CardTitle>
        </div>
        <CardDescription>
          Merender dokumen markdown dan respons teknis dari pohon AST serializable dengan output aman dan penyorotan kode solid.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-border bg-card p-4">
          <MarkdownRenderer content={sampleMarkdown} />
        </div>
      </CardContent>
    </Card>
  )
}

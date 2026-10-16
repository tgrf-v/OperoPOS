import * as React from "react"
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Check,
  FileText,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ActionModal } from "./ActionModal"
import { parseSpreadsheet, matchRequiredHeader } from "@/lib/spreadsheet"

export interface ImportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  templateFilename?: string
  onDownloadTemplate: () => void
  onImportData: (rows: Record<string, string>[]) => Promise<void> | void
  requiredHeaders?: string[]
}

export function ImportModal({
  open,
  onOpenChange,
  title,
  description = "Unggah berkas Excel (.xlsx) atau CSV (.csv).",
  onDownloadTemplate,
  onImportData,
  requiredHeaders = [],
}: ImportModalProps) {
  const [file, setFile] = React.useState<File | null>(null)
  const [parsedHeaders, setParsedHeaders] = React.useState<string[]>([])
  const [parsedRows, setParsedRows] = React.useState<Record<string, string>[]>([])
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // Reset state saat modal ditutup
  React.useEffect(() => {
    if (!open) {
      setFile(null)
      setParsedHeaders([])
      setParsedRows([])
      setErrorMessage(null)
      setIsProcessing(false)
    }
  }, [open])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return
    processFile(selectedFile)
  }

  const processFile = async (selectedFile: File) => {
    setErrorMessage(null)
    setFile(selectedFile)
    setIsProcessing(true)

    try {
      const { headers, rows } = await parseSpreadsheet(selectedFile)

      if (rows.length === 0) {
        setErrorMessage("Tidak ada baris data yang ditemukan dalam berkas.")
        return
      }

      // Validasi header wajib jika ada dengan dukungan alias/sinonim Odoo
      if (requiredHeaders.length > 0) {
        const missing = requiredHeaders.filter(
          (req) => !matchRequiredHeader(req, headers)
        )

        if (missing.length > 0) {
          setErrorMessage(
            `Kolom wajib tidak ditemukan: ${missing.join(", ")}. Pastikan menggunakan format template yang disediakan.`
          )
          return
        }
      }

      setParsedHeaders(headers)
      setParsedRows(rows)
    } catch (err) {
      console.error("Gagal memproses berkas spreadsheet:", err)
      setErrorMessage("Format berkas tidak valid atau rusak. Harap gunakan berkas Excel (.xlsx / .xls) atau CSV (.csv).")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile) {
      processFile(droppedFile)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleConfirmImport = async () => {
    if (parsedRows.length === 0) return
    setIsProcessing(true)
    try {
      await onImportData(parsedRows)
      onOpenChange(false)
    } catch (err: any) {
      console.error("Gagal mengimpor data:", err)
      setErrorMessage(err?.message || "Gagal menyimpan data impor ke sistem.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleResetFile = () => {
    setFile(null)
    setParsedHeaders([])
    setParsedRows([])
    setErrorMessage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const getRowSummary = (row: Record<string, string>) => {
    if (requiredHeaders.length > 0) {
      const summaryItems: string[] = []
      for (const req of requiredHeaders) {
        const matchedKey = Object.keys(row).find(
          (k) =>
            k.toLowerCase().trim() === req.toLowerCase().trim() ||
            matchRequiredHeader(req, [k])
        )
        if (matchedKey && row[matchedKey]) {
          summaryItems.push(String(row[matchedKey]).trim())
        }
      }
      if (summaryItems.length > 0) {
        return summaryItems.slice(0, 4).join(" • ")
      }
    }

    const nonEmpties = Object.values(row)
      .map((val) => String(val || "").trim())
      .filter(Boolean)
    return nonEmpties.slice(0, 4).join(" • ") || "(Baris data)"
  }

  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      size="2xl"
      title={title}
      description={description}
      confirmLabel={
        isProcessing
          ? "Memproses..."
          : parsedRows.length > 0
          ? "Impor"
          : "Impor"
      }
      onConfirm={handleConfirmImport}
      confirmDisabled={parsedRows.length === 0 || isProcessing}
    >
      <div className="space-y-4">
        {/* Banner Unduh Template */}
        <div className="p-3.5 rounded-lg border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <FileSpreadsheet className="size-4.5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-semibold text-foreground">
                Format Template Resmi
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5">
                Mendukung berkas Excel (.xlsx) dan CSV (.csv).
              </div>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onDownloadTemplate}
            className="h-8 text-xs font-medium shrink-0 cursor-pointer border-border hover:bg-muted"
          >
            <Download className="size-3.5 mr-1.5" />
            Unduh Template
          </Button>
        </div>

        {/* Area Unggah Berkas */}
        {!file ? (
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border hover:border-emerald-600/70 rounded-lg p-6 text-center cursor-pointer transition-colors bg-card/50 hover:bg-muted/30"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="size-10 rounded-full bg-muted flex items-center justify-center mx-auto mb-2.5 text-muted-foreground">
              <Upload className="size-5 text-emerald-600" />
            </div>
            <div className="text-xs font-semibold text-foreground">
              Pilih Berkas Excel / CSV
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Klik untuk memilih berkas atau seret ke sini (.xlsx, .xls, .csv)
            </div>
          </div>
        ) : (
          <div className="border border-border rounded-lg p-3 bg-card flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <FileText className="size-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-foreground truncate">
                  {file.name}
                </div>
                <div className="text-[11px] text-muted-foreground font-mono">
                  {(file.size / 1024).toFixed(1)} KB &bull; {parsedRows.length} baris data terdeteksi
                </div>
              </div>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleResetFile}
              className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground cursor-pointer"
              title="Ganti berkas"
              aria-label="Ganti berkas"
            >
              <X className="size-4" />
            </Button>
          </div>
        )}

        {/* Pesan Kesalahan */}
        {errorMessage && (
          <div className="p-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Ringkasan Validasi Kompak */}
        {parsedRows.length > 0 && (
          <div className="rounded-lg border border-border bg-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="size-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold text-foreground flex items-center gap-2">
                    <span>Data Siap Diimpor</span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                      {parsedRows.length} Baris
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground mt-0.5">
                    Struktur kolom telah diverifikasi dan siap diproses ke sistem.
                  </div>
                </div>
              </div>
            </div>

            {/* Kolom Terverifikasi */}
            <div className="pt-2 border-t border-border/50">
              <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1.5">
                Kolom Terverifikasi
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(requiredHeaders.length > 0 ? requiredHeaders : parsedHeaders.slice(0, 5)).map((col) => (
                  <span
                    key={col}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted text-foreground border border-border flex items-center gap-1"
                  >
                    <Check className="size-3 text-emerald-600" />
                    {col}
                  </span>
                ))}
                {requiredHeaders.length === 0 && parsedHeaders.length > 5 && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground border border-border">
                    +{parsedHeaders.length - 5} lainnya
                  </span>
                )}
              </div>
            </div>

            {/* Cuplikan Sampel Data (2–3 Baris Pertama) */}
            <div className="pt-2 border-t border-border/50 space-y-1.5">
              <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Cuplikan Sampel Data
              </div>
              <div className="space-y-1">
                {parsedRows.slice(0, 3).map((row, idx) => {
                  const summaryText = getRowSummary(row)
                  return (
                    <div
                      key={idx}
                      className="px-2.5 py-1.5 rounded bg-muted/40 border border-border/60 text-xs flex items-center gap-2 min-w-0"
                    >
                      <span className="text-[10px] font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="font-mono text-[11px] text-foreground truncate min-w-0 flex-1" title={summaryText}>
                        {summaryText}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </ActionModal>
  )
}

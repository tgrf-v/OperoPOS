import * as React from "react"
import {
  Upload,
  Download,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  FileText,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { ActionModal } from "./ActionModal"
import { parseCsv } from "@/lib/spreadsheet"

export interface ImportModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  templateFilename: string
  onDownloadTemplate: () => void
  onImportData: (rows: Record<string, string>[]) => Promise<void> | void
  requiredHeaders?: string[]
}

export function ImportModal({
  open,
  onOpenChange,
  title,
  description,
  templateFilename,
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

  const processFile = (selectedFile: File) => {
    setErrorMessage(null)
    setFile(selectedFile)

    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string
        if (!text) {
          setErrorMessage("Berkas kosong atau tidak dapat dibaca.")
          return
        }

        const { headers, rows } = parseCsv(text)

        if (rows.length === 0) {
          setErrorMessage("Tidak ada baris data yang ditemukan dalam berkas.")
          return
        }

        // Validasi header wajib jika ada
        if (requiredHeaders.length > 0) {
          const lowerHeaders = headers.map((h) => h.toLowerCase().trim())
          const missing = requiredHeaders.filter(
            (req) => !lowerHeaders.includes(req.toLowerCase().trim())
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
        console.error("Gagal memproses berkas CSV:", err)
        setErrorMessage("Format berkas tidak valid. Harap gunakan format berkas CSV.")
      }
    }
    reader.onerror = () => {
      setErrorMessage("Terjadi kesalahan saat membaca berkas dari perangkat.")
    }
    reader.readAsText(selectedFile, "UTF-8")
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
          ? `Impor Data (${parsedRows.length} Baris)`
          : "Impor Data"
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
                Gunakan template standar ({templateFilename}) agar seluruh nama kolom sesuai dengan sistem.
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
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="size-10 rounded-full bg-muted flex items-center justify-center mx-auto mb-2.5 text-muted-foreground">
              <Upload className="size-5 text-emerald-600" />
            </div>
            <div className="text-xs font-semibold text-foreground">
              Pilih Berkas CSV / Excel
            </div>
            <div className="text-[11px] text-muted-foreground mt-1">
              Klik untuk memilih berkas atau seret berkas ke sini (.csv)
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
                  {(file.size / 1024).toFixed(1)} KB &bull; {parsedRows.length} baris data ditemukan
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

        {/* Preview Tabel 5 Baris Pertama */}
        {parsedRows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-600" />
                Pratinjau Data ({parsedRows.length} Baris Terdeteksi)
              </span>
              <span className="text-[11px] text-muted-foreground">
                Menampilkan maksimal 5 baris pertama
              </span>
            </div>

            <div className="border border-border rounded-md overflow-hidden max-h-48 overflow-x-auto overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-muted/50 border-b border-border text-muted-foreground font-medium">
                  <tr>
                    <th className="p-2 text-center w-8">#</th>
                    {parsedHeaders.slice(0, 6).map((header) => (
                      <th key={header} className="p-2 text-left whitespace-nowrap">
                        {header}
                      </th>
                    ))}
                    {parsedHeaders.length > 6 && (
                      <th className="p-2 text-left text-muted-foreground">...</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50 font-mono">
                  {parsedRows.slice(0, 5).map((row, idx) => (
                    <tr key={idx} className="hover:bg-muted/20">
                      <td className="p-2 text-center text-muted-foreground">{idx + 1}</td>
                      {parsedHeaders.slice(0, 6).map((header) => (
                        <td
                          key={header}
                          className="p-2 text-foreground truncate max-w-[150px] whitespace-nowrap"
                        >
                          {row[header] || "-"}
                        </td>
                      ))}
                      {parsedHeaders.length > 6 && (
                        <td className="p-2 text-muted-foreground">...</td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ActionModal>
  )
}

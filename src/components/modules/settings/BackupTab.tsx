import * as React from "react"
import {
  Download,
  Upload,
  RefreshCw,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Database,
  History,
  FileText,
  RotateCcw,
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ActionModal } from "@/components/common"
import {
  backupService,
  type OperoBackupData,
  type BackupHistoryItem,
} from "@/services"
import { cn } from "@/lib/utils"

export function BackupTab() {
  // Ringkasan data database
  const [summary, setSummary] = React.useState<{
    products: number
    contacts: number
    employees: number
    purchases: number
    invoices: number
    transactions: number
    sessions: number
  }>({
    products: 0,
    contacts: 0,
    employees: 0,
    purchases: 0,
    invoices: 0,
    transactions: 0,
    sessions: 0,
  })
  const [isLoadingSummary, setIsLoadingSummary] = React.useState(true)

  // Status proses backup
  const [isBackingUp, setIsBackingUp] = React.useState(false)
  const [backupMessage, setBackupMessage] = React.useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  // Status upload & validasi restore
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [parsedBackup, setParsedBackup] = React.useState<OperoBackupData | null>(null)
  const [fileError, setFileError] = React.useState<string | null>(null)
  const [restoreDatabase, setRestoreDatabase] = React.useState(true)
  const [restoreSettings, setRestoreSettings] = React.useState(true)
  const [isConfirmRestoreOpen, setIsConfirmRestoreOpen] = React.useState(false)
  const [isRestoring, setIsRestoring] = React.useState(false)
  const [restoreResult, setRestoreResult] = React.useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  // Riwayat
  const [history, setHistory] = React.useState<BackupHistoryItem[]>([])

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  const loadSummary = React.useCallback(async () => {
    setIsLoadingSummary(true)
    try {
      const data = await backupService.getQuickSummary()
      setSummary(data)
    } finally {
      setIsLoadingSummary(false)
    }
  }, [])

  const loadHistory = React.useCallback(() => {
    setHistory(backupService.getHistory())
  }, [])

  React.useEffect(() => {
    loadSummary()
    loadHistory()
  }, [loadSummary, loadHistory])

  // Handler Download Backup
  const handleDownloadBackup = async () => {
    setIsBackingUp(true)
    setBackupMessage(null)
    try {
      const res = await backupService.createAndDownloadFullBackup()
      if (res.success) {
        setBackupMessage({
          type: "success",
          text: `Berkas cadangan "${res.fileName}" berhasil diunduh ke perangkat Anda.`,
        })
        loadHistory()
      } else {
        setBackupMessage({
          type: "error",
          text: res.error || "Gagal membuat berkas cadangan.",
        })
      }
    } catch (err: any) {
      setBackupMessage({
        type: "error",
        text: err?.message || "Terjadi kesalahan saat memproses cadangan.",
      })
    } finally {
      setIsBackingUp(false)
    }
  }

  // Handler Pilih Berkas JSON
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    setFileError(null)
    setRestoreResult(null)
    setParsedBackup(null)

    if (!file) {
      setSelectedFile(null)
      return
    }

    if (!file.name.endsWith(".json")) {
      setFileError("Hanya berkas berformat JSON (.json) yang didukung.")
      setSelectedFile(null)
      return
    }

    setSelectedFile(file)
    const reader = new FileReader()
    reader.onload = (event) => {
      const content = event.target?.result as string
      const validation = backupService.validateBackupFile(content)
      if (!validation.isValid) {
        setFileError(validation.error || "Berkas cadangan tidak valid.")
        setParsedBackup(null)
      } else {
        setParsedBackup(validation.data || null)
      }
    }
    reader.onerror = () => {
      setFileError("Gagal membaca berkas dari penyimpanan lokal.")
      setParsedBackup(null)
    }
    reader.readAsText(file)
  }

  // Handler Eksekusi Restore
  const handleExecuteRestore = async () => {
    if (!parsedBackup) return
    setIsRestoring(true)
    setRestoreResult(null)
    setIsConfirmRestoreOpen(false)

    try {
      const res = await backupService.restoreFromBackup(parsedBackup, {
        restoreDatabase,
        restoreSettings,
      })

      if (res.success) {
        setRestoreResult({
          type: "success",
          text: `Pemulihan selesai dengan sukses! Sebanyak ${res.restoredCount || 0} entitas data dan preferensi sistem berhasil dimutakhirkan.`,
        })
        loadSummary()
        loadHistory()
      } else {
        setRestoreResult({
          type: "error",
          text: res.error || "Gagal memulihkan data dari berkas cadangan.",
        })
      }
    } catch (err: any) {
      setRestoreResult({
        type: "error",
        text: err?.message || "Terjadi kesalahan sistem saat proses pemulihan data.",
      })
    } finally {
      setIsRestoring(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Bar Ringkasan Status Database Live */}
      <Card className="border border-border/80 bg-card">
        <CardHeader className="py-3 px-5 border-b border-border/60 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <Database className="size-4 text-emerald-600" />
            Ringkasan Basis Data & Entitas Apotek
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={loadSummary}
            disabled={isLoadingSummary}
            className="h-8 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <RefreshCw
              className={cn("size-3.5 mr-1.5", isLoadingSummary && "animate-spin")}
            />
            Segarkan Status
          </Button>
        </CardHeader>
        <CardContent className="p-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="p-3 rounded-lg border border-border/60 bg-card">
              <span className="text-[11px] text-muted-foreground block font-medium">
                Master Produk
              </span>
              <p className="text-xl font-bold tracking-tight text-foreground mt-1">
                {isLoadingSummary ? "-" : summary.products.toLocaleString("id-ID")}
              </p>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Item obat & alkes
              </span>
            </div>

            <div className="p-3 rounded-lg border border-border/60 bg-card">
              <span className="text-[11px] text-muted-foreground block font-medium">
                Kontak Rekanan
              </span>
              <p className="text-xl font-bold tracking-tight text-foreground mt-1">
                {isLoadingSummary ? "-" : summary.contacts.toLocaleString("id-ID")}
              </p>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Supplier & pasien
              </span>
            </div>

            <div className="p-3 rounded-lg border border-border/60 bg-card">
              <span className="text-[11px] text-muted-foreground block font-medium">
                Karyawan & Staf
              </span>
              <p className="text-xl font-bold tracking-tight text-foreground mt-1">
                {isLoadingSummary ? "-" : summary.employees.toLocaleString("id-ID")}
              </p>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Petugas apotek
              </span>
            </div>

            <div className="p-3 rounded-lg border border-border/60 bg-card">
              <span className="text-[11px] text-muted-foreground block font-medium">
                Pesanan Pembelian
              </span>
              <p className="text-xl font-bold tracking-tight text-foreground mt-1">
                {isLoadingSummary ? "-" : summary.purchases.toLocaleString("id-ID")}
              </p>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Dokumen PO apotek
              </span>
            </div>

            <div className="p-3 rounded-lg border border-border/60 bg-card">
              <span className="text-[11px] text-muted-foreground block font-medium">
                Faktur & Tagihan
              </span>
              <p className="text-xl font-bold tracking-tight text-foreground mt-1">
                {isLoadingSummary ? "-" : summary.invoices.toLocaleString("id-ID")}
              </p>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Faktur vendor & klaim
              </span>
            </div>

            <div className="p-3 rounded-lg border border-border/60 bg-card">
              <span className="text-[11px] text-muted-foreground block font-medium">
                Transaksi Kasir
              </span>
              <p className="text-xl font-bold tracking-tight text-foreground mt-1">
                {isLoadingSummary ? "-" : summary.transactions.toLocaleString("id-ID")}
              </p>
              <span className="text-[10px] text-muted-foreground mt-0.5 block">
                Riwayat POS penjualan
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Dua Kolom Aksi: Pencadangan & Pemulihan (Split 50/50 Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kolom Kiri: Unduh Cadangan Data */}
        <Card className="border border-border/80 bg-card flex flex-col justify-between">
          <CardHeader className="py-4 px-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Download className="size-4 text-emerald-600" />
              Pencadangan Sistem & Basis Data
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3.5">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Fitur ini membuat salinan arsip menyeluruh (*Full Snapshot*) dari seluruh ekosistem operasional apotek ke dalam satu berkas terstruktur berformat JSON.
              </p>

              <div className="p-3.5 rounded-lg border border-border/60 bg-card space-y-2">
                <span className="text-xs font-semibold text-foreground block">
                  Cakupan Berkas Cadangan:
                </span>
                <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside">
                  <li>Seluruh 19 tabel basis data Supabase (Master obat, transaksi POS, mutasi stok, PO, faktur, kontak, dan karyawan).</li>
                  <li>Profil legalitas, izin apoteker, dan identitas apotek.</li>
                  <li>Konfigurasi kanal pembayaran dan persentase tarif pajak.</li>
                  <li>Format cetak struk thermal kasir.</li>
                  <li>Hak akses, peran pengguna, dan akun pengiriman email Gmail SMTP.</li>
                </ul>
              </div>

              {backupMessage && (
                <div
                  className={cn(
                    "p-3 rounded-lg text-xs flex items-start gap-2 border",
                    backupMessage.type === "success"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                      : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800"
                  )}
                >
                  {backupMessage.type === "success" ? (
                    <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="size-4 shrink-0 mt-0.5 text-red-600" />
                  )}
                  <span className="leading-relaxed">{backupMessage.text}</span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border/60">
              <Button
                onClick={handleDownloadBackup}
                disabled={isBackingUp}
                className="w-full text-xs h-10 font-medium text-white bg-emerald-600 hover:bg-emerald-700 cursor-pointer shadow-sm transition-all"
              >
                {isBackingUp ? (
                  <>
                    <RefreshCw className="size-3.5 mr-2 animate-spin" />
                    Sedang Mengompresi & Menyusun Cadangan...
                  </>
                ) : (
                  <>
                    <Download className="size-3.5 mr-2" />
                    Unduh Arsip Cadangan (.json)
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Kolom Kanan: Pulihkan Data dari Berkas */}
        <Card className="border border-border/80 bg-card flex flex-col justify-between">
          <CardHeader className="py-4 px-5 border-b border-border/60">
            <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Upload className="size-4 text-emerald-600" />
              Pemulihan Sistem dari Berkas Cadangan
            </CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-3.5">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Unggah berkas cadangan resmi (*.json*) yang diunduh sebelumnya untuk mengembalikan atau menyinkronkan seluruh basis data dan pengaturan apotek.
              </p>

              {/* Area Pemilihan Berkas */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "p-5 rounded-lg border-2 border-dashed cursor-pointer text-center transition-all bg-card",
                  selectedFile && parsedBackup
                    ? "border-emerald-500/70 bg-emerald-50/20 dark:bg-emerald-950/20"
                    : fileError
                    ? "border-red-400 bg-red-50/20 dark:bg-red-950/20"
                    : "border-border hover:border-emerald-500/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/50"
                )}
              >
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <FileText className="size-6 text-muted-foreground" />
                  <span className="text-xs font-semibold text-foreground mt-1">
                    {selectedFile ? selectedFile.name : "Klik untuk memilih berkas cadangan (.json)"}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {selectedFile
                      ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                      : "Pilih berkas arsip yang sebelumnya diunduh dari OperoPOS"}
                  </span>
                </div>
              </div>

              {/* Tampilan Error Berkas */}
              {fileError && (
                <div className="p-3 rounded-lg text-xs flex items-start gap-2 border bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800">
                  <AlertTriangle className="size-4 shrink-0 mt-0.5 text-red-600" />
                  <span className="leading-relaxed">{fileError}</span>
                </div>
              )}

              {/* Pratinjau Isi Cadangan yang Divalidasi */}
              {parsedBackup && (
                <div className="p-3.5 rounded-lg border border-border/60 bg-card space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-border/50">
                    <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                      <FileCheck2 className="size-3.5 text-emerald-600" />
                      Arsip Terverifikasi Valid
                    </span>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      v{parsedBackup.version}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    <div className="p-2 rounded bg-card border border-border/50">
                      <span className="text-[10px] text-muted-foreground block">Waktu Arsip</span>
                      <span className="font-semibold text-foreground truncate block">
                        {parsedBackup.createdAt || parsedBackup.timestamp.slice(0, 16)}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-card border border-border/50">
                      <span className="text-[10px] text-muted-foreground block">Katalog Obat</span>
                      <span className="font-semibold text-foreground">
                        {parsedBackup.summary?.totalProducts || 0} item
                      </span>
                    </div>
                    <div className="p-2 rounded bg-card border border-border/50">
                      <span className="text-[10px] text-muted-foreground block">Transaksi POS</span>
                      <span className="font-semibold text-foreground">
                        {parsedBackup.summary?.totalPosTransactions || 0} struk
                      </span>
                    </div>
                    <div className="p-2 rounded bg-card border border-border/50">
                      <span className="text-[10px] text-muted-foreground block">Kontak Rekanan</span>
                      <span className="font-semibold text-foreground">
                        {parsedBackup.summary?.totalContacts || 0} kontak
                      </span>
                    </div>
                    <div className="p-2 rounded bg-card border border-border/50">
                      <span className="text-[10px] text-muted-foreground block">PO & Tagihan</span>
                      <span className="font-semibold text-foreground">
                        {(parsedBackup.summary?.totalPurchaseOrders || 0) +
                          (parsedBackup.summary?.totalInvoices || 0)}{" "}
                        dokumen
                      </span>
                    </div>
                    <div className="p-2 rounded bg-card border border-border/50">
                      <span className="text-[10px] text-muted-foreground block">Pengaturan</span>
                      <span className="font-semibold text-foreground">Tersedia</span>
                    </div>
                  </div>

                  {/* Opsi Selektif Pemulihan */}
                  <div className="pt-2 space-y-2 border-t border-border/50">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-foreground">
                      <input
                        type="checkbox"
                        checked={restoreDatabase}
                        onChange={(e) => setRestoreDatabase(e.target.checked)}
                        className="rounded border-border accent-emerald-600 size-3.5 cursor-pointer"
                      />
                      <span>Pulihkan Data Supabase (Master Obat, Transaksi Kasir, Kontak & Faktur)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-foreground">
                      <input
                        type="checkbox"
                        checked={restoreSettings}
                        onChange={(e) => setRestoreSettings(e.target.checked)}
                        className="rounded border-border accent-emerald-600 size-3.5 cursor-pointer"
                      />
                      <span>Pulihkan Preferensi Sistem (Profil Apotek, Metode Pembayaran & Hak Akses)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Feedback Hasil Restore */}
              {restoreResult && (
                <div
                  className={cn(
                    "p-3 rounded-lg text-xs flex items-start gap-2 border",
                    restoreResult.type === "success"
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                      : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800"
                  )}
                >
                  {restoreResult.type === "success" ? (
                    <CheckCircle2 className="size-4 shrink-0 mt-0.5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="size-4 shrink-0 mt-0.5 text-red-600" />
                  )}
                  <div className="space-y-1.5 flex-1">
                    <span className="leading-relaxed block">{restoreResult.text}</span>
                    {restoreResult.type === "success" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.location.reload()}
                        className="text-xs h-7 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100/50 cursor-pointer"
                      >
                        <RotateCcw className="size-3 mr-1" />
                        Muat Ulang Halaman untuk Memperbarui Layar
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border/60">
              <Button
                onClick={() => setIsConfirmRestoreOpen(true)}
                disabled={!parsedBackup || isRestoring || (!restoreDatabase && !restoreSettings)}
                className="w-full text-xs h-10 font-medium text-white bg-slate-800 hover:bg-slate-900 cursor-pointer shadow-sm transition-all disabled:opacity-50"
              >
                {isRestoring ? (
                  <>
                    <RefreshCw className="size-3.5 mr-2 animate-spin" />
                    Sedang Memulihkan Data ke Sistem...
                  </>
                ) : (
                  <>
                    <HardDrive className="size-3.5 mr-2" />
                    Pulihkan Data Sistem dari Berkas Ini
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Riwayat Aktivitas Pencadangan & Pemulihan */}
      <Card className="border border-border/80 bg-card">
        <CardHeader className="py-3.5 px-5 border-b border-border/60 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-2">
            <History className="size-4 text-emerald-600" />
            Riwayat Aktivitas Pencadangan & Pemulihan
          </CardTitle>
          <span className="text-[11px] text-muted-foreground">
            Menampilkan catatan lokal terbaru
          </span>
        </CardHeader>
        <CardContent className="p-0">
          {history.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              Belum ada riwayat aktivitas pencadangan atau pemulihan data pada peramban ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/40 text-muted-foreground border-b border-border text-[11px] font-medium uppercase">
                  <tr>
                    <th className="py-2.5 px-4">Tipe Aksi</th>
                    <th className="py-2.5 px-4">Keterangan / Berkas</th>
                    <th className="py-2.5 px-4 text-center">Entitas Diproses</th>
                    <th className="py-2.5 px-4">Waktu Eksekusi</th>
                    <th className="py-2.5 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/20">
                      <td className="py-3 px-4 font-medium">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium",
                            item.action === "backup"
                              ? "bg-emerald-500/10 text-emerald-600"
                              : "bg-blue-500/10 text-blue-600"
                          )}
                        >
                          {item.action === "backup" ? (
                            <Download className="size-3" />
                          ) : (
                            <Upload className="size-3" />
                          )}
                          {item.action === "backup" ? "Cadangkan" : "Pulihkan"}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium text-foreground">
                        <div>{item.fileName}</div>
                        {item.notes && (
                          <div className="text-[10px] text-muted-foreground">{item.notes}</div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-mono">
                        {item.itemsCount.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {new Date(item.timestamp).toLocaleString("id-ID", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                          <CheckCircle2 className="size-3" />
                          Berhasil
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Konfirmasi Keamanan Pemulihan Data */}
      <ActionModal
        open={isConfirmRestoreOpen}
        onOpenChange={setIsConfirmRestoreOpen}
        title="Konfirmasi Pemulihan Data Sistem"
        confirmLabel="Ya, Lanjutkan Pemulihan Data"
        cancelLabel="Batalkan"
        confirmVariant="destructive"
        onConfirm={handleExecuteRestore}
      >
        <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
          <p>
            Anda akan memulihkan data sistem dari berkas cadangan berikut:
          </p>
          <div className="p-3 rounded-lg border border-border/80 bg-card space-y-1">
            <p className="font-semibold text-foreground">
              {selectedFile?.name}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Dibuat pada: {parsedBackup?.createdAt || parsedBackup?.timestamp}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Total entitas dalam arsip:{" "}
              {parsedBackup?.summary
                ? Object.values(parsedBackup.summary).reduce((a, b) => a + b, 0).toLocaleString("id-ID")
                : 0}{" "}
              entitas
            </p>
          </div>
          <p className="text-amber-600 dark:text-amber-400 font-medium">
            Perhatian: Tindakan ini akan memperbarui dan menggabungkan rekaman data pada basis data serta menimpa pengaturan aplikasi dengan isi dari berkas ini.
          </p>
        </div>
      </ActionModal>
    </div>
  )
}

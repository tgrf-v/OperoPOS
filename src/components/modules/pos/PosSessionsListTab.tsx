import * as React from "react"
import { Search, FileText } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { StatusBadge, ActionModal, KeyValueRow } from "@/components/common"
import { posService } from "@/services/posService"
import type { PosSession } from "./types"

export function PosSessionsListTab() {
  const [sessions, setSessions] = React.useState<PosSession[]>([])
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState<"all" | "opened" | "closed">("all")
  const [selectedSession, setSelectedSession] = React.useState<PosSession | null>(null)
  const [isDetailOpen, setIsDetailOpen] = React.useState(false)

  React.useEffect(() => {
    async function loadSessions() {
      const data = await posService.getSessions()
      setSessions(data)
    }
    loadSessions()
  }, [])

  const filteredSessions = sessions.filter((sess) => {
    const matchesSearch =
      sess.sessionNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sess.responsibleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sess.registerName.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === "all" || sess.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleOpenDetail = (sess: PosSession) => {
    setSelectedSession(sess)
    setIsDetailOpen(true)
  }

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Riwayat Sesi Kasir & Shift (POS Sessions)
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Total Sesi: <strong className="text-foreground">{sessions.length}</strong></span>
          <span>•</span>
          <span>Aktif: <strong className="text-emerald-600">{sessions.filter((s) => s.status === "opened").length}</strong></span>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nomor sesi, kasir, terminal..."
            className="pl-9 h-9 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-lg border border-border bg-card self-start sm:self-auto text-xs">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              statusFilter === "all"
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            Semua ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("opened")}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              statusFilter === "opened"
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            Sedang Berjalan ({sessions.filter((s) => s.status === "opened").length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("closed")}
            className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
              statusFilter === "closed"
                ? "bg-foreground text-background font-semibold shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            Ditutup ({sessions.filter((s) => s.status === "closed").length})
          </button>
        </div>
      </div>

      {/* Tabel Sesi Odoo */}
      <div className="border border-border rounded-lg overflow-hidden bg-background">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground font-semibold select-none">
            <tr>
              <th className="py-2.5 px-3 text-left">Nomor Sesi</th>
              <th className="py-2.5 px-3 text-left">Terminal Kasir</th>
              <th className="py-2.5 px-3 text-left">Kasir Pembuka</th>
              <th className="py-2.5 px-3 text-left">Waktu Buka</th>
              <th className="py-2.5 px-3 text-right">Modal Awal</th>
              <th className="py-2.5 px-3 text-left">Waktu Tutup</th>
              <th className="py-2.5 px-3 text-right">Total Omzet Shift</th>
              <th className="py-2.5 px-3 text-right">Kas Akhir Fisik</th>
              <th className="py-2.5 px-3 text-center">Selisih Kas</th>
              <th className="py-2.5 px-3 text-center">Status</th>
              <th className="py-2.5 px-2 text-center w-14">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {filteredSessions.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center text-muted-foreground">
                  Tidak ada data sesi kasir yang ditemukan.
                </td>
              </tr>
            ) : (
              filteredSessions.map((sess) => {
                const diff = sess.difference ?? 0
                return (
                  <tr key={sess.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-2.5 px-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      {sess.sessionNumber}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-foreground">
                      {sess.registerName}
                    </td>
                    <td className="py-2.5 px-3 text-foreground">
                      {sess.responsibleName}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-muted-foreground">
                      {sess.openingDate}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-foreground">
                      Rp {sess.openingBalance.toLocaleString("id-ID")}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-muted-foreground">
                      {sess.closingDate || "-"}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                      Rp {sess.totalSales.toLocaleString("id-ID")}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-foreground">
                      {sess.closingBalance !== undefined
                        ? `Rp ${sess.closingBalance.toLocaleString("id-ID")}`
                        : "-"}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono">
                      {sess.status === "closed" ? (
                        diff === 0 ? (
                          <span className="text-emerald-600 font-bold">Pas (Rp 0)</span>
                        ) : diff > 0 ? (
                          <span className="text-emerald-600 font-bold">+Rp {diff.toLocaleString("id-ID")}</span>
                        ) : (
                          <span className="text-destructive font-bold">-Rp {Math.abs(diff).toLocaleString("id-ID")}</span>
                        )
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      {sess.status === "opened" ? (
                        <StatusBadge variant="success">Sedang Berjalan</StatusBadge>
                      ) : (
                        <StatusBadge variant="neutral">Ditutup</StatusBadge>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDetail(sess)}
                        className="h-7 w-7 p-0 cursor-pointer"
                        title="Lihat Detail Rekonsiliasi Sesi"
                      >
                        <FileText className="size-3.5 text-foreground" />
                      </Button>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Detail Rekap Sesi / Z-Report */}
      {selectedSession && (
        <ActionModal
          open={isDetailOpen}
          onOpenChange={setIsDetailOpen}
          title={`Detail Sesi: ${selectedSession.sessionNumber}`}
          description={`Kasir: ${selectedSession.responsibleName} • ${selectedSession.registerName}`}
          confirmLabel="Cetak Laporan Sesi (Z-Report)"
          onConfirm={() => window.print()}
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-2">
              <KeyValueRow label="Status Sesi" value={selectedSession.status === "opened" ? "SEDANG BERJALAN" : "DITUTUP & DIBUKUKAN"} />
              <KeyValueRow label="Waktu Pembukaan" value={selectedSession.openingDate} />
              <KeyValueRow label="Waktu Penutupan" value={selectedSession.closingDate || "Masih Aktif"} />
              <KeyValueRow label="Kasir Penanggung Jawab" value={selectedSession.responsibleName} />
            </div>

            <div className="p-3 rounded-lg border border-border bg-card space-y-2">
              <div className="text-[11px] font-bold text-foreground border-b border-border pb-1">
                Rekapitulasi Penjualan & Kas Shift
              </div>
              <KeyValueRow label="Saldo Modal Awal (Cash Float)" value={`Rp ${selectedSession.openingBalance.toLocaleString("id-ID")}`} isMono />
              <KeyValueRow label="Total Penjualan Tunai" value={`Rp ${selectedSession.cashSales.toLocaleString("id-ID")}`} isMono />
              <KeyValueRow label="Total Penjualan Non-Tunai (QRIS/Transfer/Platform)" value={`Rp ${selectedSession.nonCashSales.toLocaleString("id-ID")}`} isMono />
              <KeyValueRow label="TOTAL OMZET SESI" value={`Rp ${selectedSession.totalSales.toLocaleString("id-ID")}`} isTotal isMono />
            </div>

            {selectedSession.status === "closed" && (
              <div className="p-3 rounded-lg border border-border bg-muted/20 space-y-2">
                <div className="text-[11px] font-bold text-foreground border-b border-border pb-1">
                  Kontrol Kas Akhir (Cash Difference)
                </div>
                <KeyValueRow
                  label="Kas Teoretis Sistem (Modal + Tunai)"
                  value={`Rp ${(selectedSession.openingBalance + selectedSession.cashSales).toLocaleString("id-ID")}`}
                  isMono
                />
                <KeyValueRow
                  label="Uang Kas Fisik Penutupan"
                  value={selectedSession.closingBalance !== undefined ? `Rp ${selectedSession.closingBalance.toLocaleString("id-ID")}` : "-"}
                  isMono
                />
                <KeyValueRow
                  label="Selisih Uang Kas"
                  value={
                    selectedSession.difference === 0
                      ? "Pas (Rp 0)"
                      : selectedSession.difference && selectedSession.difference > 0
                      ? `Lebih: +Rp ${selectedSession.difference.toLocaleString("id-ID")}`
                      : `Kurang: -Rp ${Math.abs(selectedSession.difference || 0).toLocaleString("id-ID")}`
                  }
                  isTotal
                  isMono
                />
              </div>
            )}

            {selectedSession.notes && (
              <div className="p-2.5 rounded-lg border border-border bg-background text-[11px] font-sans text-muted-foreground">
                <strong className="text-foreground block mb-0.5">Catatan Shift:</strong>
                {selectedSession.notes}
              </div>
            )}
          </div>
        </ActionModal>
      )}
    </div>
  )
}

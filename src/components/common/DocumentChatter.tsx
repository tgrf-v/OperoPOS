import * as React from "react"
import {
  FileText,
  Calendar,
  Send,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DatePicker } from "./DatePicker"
import { useAuth } from "@/contexts/AuthContext"

export interface ChatterLogItem {
  id: string
  author: string
  timestamp: string
  dateGroup?: string
  type: "audit" | "note" | "status_change" | "activity"
  title?: string
  content?: string
  changes?: {
    field: string
    oldVal?: string | number
    newVal?: string | number
  }[]
}

export interface DocumentChatterProps {
  documentId?: string
  documentType?: string
  initialLogs?: ChatterLogItem[]
  onAddNote?: (note: string) => void
  currentUser?: string
}

export function DocumentChatter({
  initialLogs = [],
  onAddNote,
  currentUser = "Apoteker (Admin)",
}: DocumentChatterProps) {
  const { user } = useAuth()
  const effectiveUser = user ? `${user.name} (${user.jobTitle})` : currentUser

  const [logs, setLogs] = React.useState<ChatterLogItem[]>(initialLogs)
  const [activeTab, setActiveTab] = React.useState<"none" | "note" | "activity">("note")
  const [noteText, setNoteText] = React.useState("")
  const [activityText, setActivityText] = React.useState("")
  const [activityDate, setActivityDate] = React.useState("")

  React.useEffect(() => {
    if (initialLogs.length > 0) {
      setLogs(initialLogs)
    }
  }, [initialLogs])

  const handlePostNote = () => {
    if (!noteText.trim()) return

    const newLog: ChatterLogItem = {
      id: `note-${Date.now()}`,
      author: effectiveUser,
      timestamp: "Baru saja",
      dateGroup: "Hari ini",
      type: "note",
      title: "Catatan Internal",
      content: noteText.trim(),
    }

    setLogs([newLog, ...logs])
    if (onAddNote) onAddNote(noteText.trim())
    setNoteText("")
  }

  const handleScheduleActivity = () => {
    if (!activityText.trim()) return

    const newLog: ChatterLogItem = {
      id: `act-${Date.now()}`,
      author: effectiveUser,
      timestamp: "Baru saja",
      dateGroup: "Hari ini",
      type: "activity",
      title: "Aktivitas Dijadwalkan",
      content: `${activityText.trim()} ${activityDate ? `(Tenggat: ${activityDate})` : ""}`,
    }


    setLogs([newLog, ...logs])
    setActivityText("")
    setActivityDate("")
    setActiveTab("none")
  }

  // Pengelompokan log berdasarkan grup tanggal
  const groupedLogs = React.useMemo(() => {
    const groups: { [key: string]: ChatterLogItem[] } = {}
    logs.forEach((item) => {
      const groupKey = item.dateGroup || "Riwayat Dokumen"
      if (!groups[groupKey]) groups[groupKey] = []
      groups[groupKey].push(item)
    })
    return groups
  }, [logs])

  return (
    <div className="w-full flex flex-col bg-card border border-border rounded-xl overflow-hidden shadow-2xs">
      {/* 1. Header Toolbar Chatter ala Odoo */}
      <div className="px-3.5 py-2.5 bg-card border-b border-border flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant={activeTab === "note" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab(activeTab === "note" ? "none" : "note")}
            className={`h-7 px-2.5 text-xs font-semibold cursor-pointer ${
              activeTab === "note"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FileText className="size-3.5 mr-1 text-emerald-600" />
            <span>Log Catatan</span>
          </Button>

          <Button
            type="button"
            variant={activeTab === "activity" ? "default" : "ghost"}
            size="sm"
            onClick={() => setActiveTab(activeTab === "activity" ? "none" : "activity")}
            className={`h-7 px-2.5 text-xs font-semibold cursor-pointer ${
              activeTab === "activity"
                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Calendar className="size-3.5 mr-1" />
            <span>Aktivitas</span>
          </Button>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
          <span className="flex items-center gap-1 text-[11px] font-mono">
            <Users className="size-3.5" />
            <span>2 Pengikut</span>
          </span>
        </div>
      </div>

      {/* 2. Interactive Input Box: Log Catatan Internal */}
      {activeTab === "note" && (
        <div className="p-3 bg-card border-b border-border space-y-2">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Tulis catatan internal atau memo apotek untuk dokumen ini..."
            rows={2}
            className="w-full text-xs rounded-md border border-border bg-card p-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-600 resize-none font-sans"
          />
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("none")}
              className="h-6.5 text-[11px] px-2.5"
            >
              Batal
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handlePostNote}
              disabled={!noteText.trim()}
              className="h-6.5 text-[11px] px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
            >
              <Send className="size-3 mr-1" />
              Catat
            </Button>
          </div>
        </div>
      )}

      {/* 3. Interactive Input Box: Jadwalkan Aktivitas */}
      {activeTab === "activity" && (
        <div className="p-3 bg-card border-b border-border space-y-2">
          <input
            type="text"
            value={activityText}
            onChange={(e) => setActivityText(e.target.value)}
            placeholder="Rencana aktivitas (misal: Follow up faktur ke PBF)..."
            className="w-full text-xs rounded-md border border-border bg-card p-2 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-emerald-600 font-sans"
          />
          <div className="flex items-center justify-between gap-2">
            <DatePicker
              value={activityDate}
              onChange={setActivityDate}
              className="h-7 text-xs w-36"
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setActiveTab("none")}
                className="h-6.5 text-[11px] px-2.5"
              >
                Batal
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleScheduleActivity}
                disabled={!activityText.trim()}
                className="h-6.5 text-[11px] px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
              >
                Jadwalkan
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Timeline Feed / Linimasa Audit Trail */}
      <div className="p-3.5 space-y-5 max-h-[580px] overflow-y-auto">
        {Object.entries(groupedLogs).map(([groupTitle, items]) => (
          <div key={groupTitle} className="space-y-3">
            {/* Header Grup Tanggal */}
            <div className="flex items-center gap-2 my-2">
              <div className="h-px bg-border flex-1" />
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground px-2 py-0.5 rounded-full bg-muted border border-border/60">
                {groupTitle}
              </span>
              <div className="h-px bg-border flex-1" />
            </div>

            {/* Item Riwayat */}
            <div className="space-y-3">
              {items.map((log) => {
                const authorInitial = log.author.slice(0, 2).toUpperCase()

                return (
                  <div key={log.id} className="flex items-start gap-2.5 text-xs">
                    {/* Avatar Inisial */}
                    <div
                      className={`size-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border ${
                        log.type === "note"
                          ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-600/30"
                          : log.type === "status_change"
                          ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-border"
                          : "bg-muted text-muted-foreground border-border"
                      }`}
                    >
                      {authorInitial}
                    </div>

                    {/* Konten Log */}
                    <div className="flex-1 space-y-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="font-semibold text-foreground text-xs truncate">
                          {log.author}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono shrink-0">
                          {log.timestamp}
                        </span>
                      </div>

                      {/* Tipe: Catatan Internal */}
                      {log.type === "note" && (
                        <div className="p-2 rounded-lg bg-muted/40 border border-border text-foreground font-sans text-xs leading-relaxed">
                          {log.content}
                        </div>
                      )}

                      {/* Tipe: Perubahan Status */}
                      {log.type === "status_change" && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CheckCircle2 className="size-3 text-emerald-600 shrink-0" />
                          <span className="font-medium text-foreground">{log.content}</span>
                        </div>
                      )}

                      {/* Tipe: Audit Perubahan Field Otomatis */}
                      {log.type === "audit" && (
                        <div className="space-y-1 text-xs">
                          {log.title && (
                            <p className="font-medium text-foreground">{log.title}</p>
                          )}
                          {log.changes && log.changes.length > 0 && (
                            <ul className="space-y-0.5 text-muted-foreground font-mono text-[11px] pl-2 border-l-2 border-border">
                              {log.changes.map((c, idx) => (
                                <li key={idx} className="flex items-center gap-1 flex-wrap">
                                  <span className="font-semibold text-foreground">{c.field}:</span>
                                  {c.oldVal !== undefined && (
                                    <>
                                      <span className="line-through text-muted-foreground/80">
                                        {c.oldVal}
                                      </span>
                                      <ArrowRight className="size-2.5 text-muted-foreground" />
                                    </>
                                  )}
                                  <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                    {c.newVal}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      {/* Tipe: Aktivitas */}
                      {log.type === "activity" && (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/20 p-1.5 rounded border border-border/50">
                          <Clock className="size-3 text-slate-500 shrink-0" />
                          <span className="font-medium text-foreground">{log.content}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

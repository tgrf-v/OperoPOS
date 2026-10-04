import * as React from "react"
import { ActionModal } from "@/components/common"
import { Textarea } from "@/components/ui/textarea"
import { FileText } from "lucide-react"

interface OrderNoteModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialNote?: string
  onSaveNote: (note: string) => void
}

interface NoteFormProps {
  initialNote: string
  onSaveNote: (note: string) => void
  onClose: () => void
}

function NoteForm({ initialNote, onSaveNote, onClose }: NoteFormProps) {
  const [note, setNote] = React.useState(initialNote)

  const handleSave = () => {
    onSaveNote(note.trim())
    onClose()
  }

  return (
    <>
      <div className="space-y-2 pt-1">
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Contoh: Aturan minum 3x1 setelah makan, resep dr. Hendra..."
          rows={4}
          className="text-sm md:text-sm resize-none p-3 rounded-lg"
        />
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
        <button
          type="button"
          onClick={onClose}
          className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="h-10 px-4 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <FileText className="size-4" />
          <span>Simpan Catatan</span>
        </button>
      </div>
    </>
  )
}

export function OrderNoteModal({
  open,
  onOpenChange,
  initialNote = "",
  onSaveNote,
}: OrderNoteModalProps) {
  return (
    <ActionModal
      open={open}
      onOpenChange={onOpenChange}
      title="Catatan Pesanan Kasir"
      footer={null}
    >
      <NoteForm
        key={initialNote}
        initialNote={initialNote}
        onSaveNote={onSaveNote}
        onClose={() => onOpenChange(false)}
      />
    </ActionModal>
  )
}

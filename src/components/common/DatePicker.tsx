import * as React from "react"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export interface DatePickerProps {
  value?: string // Format: YYYY-MM-DD
  onChange?: (value: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
  id?: string
}

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
]

const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"]

export function DatePicker({
  value,
  onChange,
  placeholder = "Pilih tanggal...",
  className,
  disabled = false,
  id,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  // Parse initial year & month based on current value or today
  const parsedValue = React.useMemo(() => {
    if (!value) return null
    const parts = value.split("-").map(Number)
    if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
      return { year: parts[0], month: parts[1] - 1, day: parts[2] }
    }
    return null
  }, [value])

  const [navOffset, setNavOffset] = React.useState<number | null>(null)

  // Nilai tahun dan bulan aktif
  const { viewYear, viewMonth } = React.useMemo(() => {
    const baseDate = parsedValue
      ? new Date(parsedValue.year, parsedValue.month, 1)
      : new Date()
    if (navOffset !== null) {
      baseDate.setMonth(baseDate.getMonth() + navOffset)
    }
    return {
      viewYear: baseDate.getFullYear(),
      viewMonth: baseDate.getMonth(),
    }
  }, [parsedValue, navOffset])

  // Reset offset saat popover dibuka atau ditutup
  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (!isOpen) {
      setNavOffset(null)
    }
  }

  // Display text formatted as DD/MM/YYYY
  const displayLabel = React.useMemo(() => {
    if (!parsedValue) return placeholder
    const dd = String(parsedValue.day).padStart(2, "0")
    const mm = String(parsedValue.month + 1).padStart(2, "0")
    const yyyy = String(parsedValue.year)
    return `${dd}/${mm}/${yyyy}`
  }, [parsedValue, placeholder])

  const handlePrevMonth = () => {
    setNavOffset((prev) => (prev ?? 0) - 1)
  }

  const handleNextMonth = () => {
    setNavOffset((prev) => (prev ?? 0) + 1)
  }

  const handleSelectDay = (day: number) => {
    const yyyy = String(viewYear)
    const mm = String(viewMonth + 1).padStart(2, "0")
    const dd = String(day).padStart(2, "0")
    const formatted = `${yyyy}-${mm}-${dd}`
    onChange?.(formatted)
    setNavOffset(null)
    setOpen(false)
  }

  const handleSetToday = () => {
    const now = new Date()
    const yyyy = String(now.getFullYear())
    const mm = String(now.getMonth() + 1).padStart(2, "0")
    const dd = String(now.getDate()).padStart(2, "0")
    const formatted = `${yyyy}-${mm}-${dd}`
    onChange?.(formatted)
    setNavOffset(null)
    setOpen(false)
  }

  // Days calculations
  const daysInMonth = React.useMemo(
    () => new Date(viewYear, viewMonth + 1, 0).getDate(),
    [viewYear, viewMonth]
  )
  const firstDayWeekday = React.useMemo(
    () => new Date(viewYear, viewMonth, 1).getDay(),
    [viewYear, viewMonth]
  )

  const { isCurrentMonthToday, todayDate } = React.useMemo(() => {
    const today = new Date()
    return {
      isCurrentMonthToday:
        today.getFullYear() === viewYear && today.getMonth() === viewMonth,
      todayDate: today.getDate(),
    }
  }, [viewYear, viewMonth])

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <button
            id={id}
            type="button"
            disabled={disabled}
            className={cn(
              "h-9 px-3 rounded-md border border-border bg-background text-xs font-mono text-foreground flex items-center justify-between gap-2 hover:bg-muted/30 focus:outline-none focus:ring-1 focus:ring-ring disabled:opacity-50 transition-colors w-full",
              !parsedValue && "text-muted-foreground font-sans",
              className
            )}
          />
        }
      >
        <span>{displayLabel}</span>
        <CalendarDays className="size-3.5 text-muted-foreground shrink-0" />
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-64 p-3 bg-card border border-border shadow-lg rounded-lg text-foreground select-none"
      >
        {/* Month & Year header */}
        <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-border/60">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Bulan sebelumnya"
          >
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-xs font-semibold font-sans">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Bulan berikutnya"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Weekday labels */}
        <div className="grid grid-cols-7 gap-1 text-center mb-1">
          {DAY_LABELS.map((d) => (
            <span
              key={d}
              className="text-[10px] font-medium text-muted-foreground py-0.5"
            >
              {d}
            </span>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
          {Array.from({ length: firstDayWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} className="size-7" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1
            const isSelected =
              parsedValue?.year === viewYear &&
              parsedValue?.month === viewMonth &&
              parsedValue?.day === dayNum

            const isToday = isCurrentMonthToday && todayDate === dayNum

            return (
              <button
                key={`day-${dayNum}`}
                type="button"
                onClick={() => handleSelectDay(dayNum)}
                className={cn(
                  "size-7 rounded flex items-center justify-center transition-colors text-xs",
                  isSelected
                    ? "bg-emerald-600 text-white font-semibold"
                    : isToday
                    ? "border border-emerald-600 text-emerald-600 font-semibold hover:bg-muted"
                    : "hover:bg-muted text-foreground"
                )}
              >
                {dayNum}
              </button>
            )
          })}
        </div>

        {/* Footer shortcuts */}
        <div className="pt-2 mt-2 border-t border-border/60 flex items-center justify-between">
          <button
            type="button"
            onClick={handleSetToday}
            className="text-[11px] font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            Pilih Hari Ini
          </button>
          {parsedValue && (
            <button
              type="button"
              onClick={() => {
                onChange?.("")
                setOpen(false)
              }}
              className="text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Hapus
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

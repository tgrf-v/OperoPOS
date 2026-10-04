import * as React from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChevronDown, Check } from "lucide-react"
import { cn } from "@/lib/utils"

export interface FormSelectOption {
  value: string
  label: string
  description?: string
}

export interface FormSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: FormSelectOption[]
  placeholder?: string
  className?: string
  disabled?: boolean
}

/**
 * Komponen Dropdown Many2one terinspirasi Odoo ERP.
 * - Posisi selalu terkunci full ke bawah (side="bottom").
 * - Bisa langsung diketik di input trigger untuk menyaring pilihan secara realtime.
 * - Highlight baris yang tegas dan bersih (Clean Monochromatic).
 * - Navigasi keyboard penuh (ArrowUp, ArrowDown, Enter, Escape).
 */
export function FormSelect({
  value,
  onValueChange,
  options,
  placeholder = "Pilih atau ketik...",
  className,
  disabled = false,
}: FormSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [highlightedIndex, setHighlightedIndex] = React.useState(0)
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Opsi terpilih saat ini
  const selectedOption = React.useMemo(() => {
    return options.find((opt) => opt.value === value)
  }, [options, value])

  // Nilai teks tampilan di dalam input trigger
  const displayValue = open ? searchQuery : (selectedOption?.label || "")

  // Filter opsi sesuai input pencarian
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery.trim()) return options
    const query = searchQuery.toLowerCase().trim()
    return options.filter((opt) => opt.label.toLowerCase().includes(query))
  }, [options, searchQuery])


  const handleOpenChange = (nextOpen: boolean) => {
    if (disabled) return
    setOpen(nextOpen)
    if (nextOpen) {
      setSearchQuery("")
      setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      }, 20)
    } else {
      setSearchQuery("")
    }
  }

  const handleSelect = (val: string) => {
    onValueChange(val)
    setOpen(false)
    setSearchQuery("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        setOpen(true)
      }
      return
    }

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1 < filteredOptions.length ? prev + 1 : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredOptions.length - 1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (filteredOptions[highlightedIndex]) {
        handleSelect(filteredOptions[highlightedIndex].value)
      }
    } else if (e.key === "Escape") {
      e.preventDefault()
      setOpen(false)
      setSearchQuery("")
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        nativeButton={false}
        render={(props) => (
          <div
            {...props}
            className={cn(
              "group relative flex items-center w-full h-9 rounded-md border border-input bg-background px-2.5 text-xs shadow-xs transition-colors cursor-text",
              "focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
              disabled && "opacity-50 cursor-not-allowed bg-muted/40",
              className
            )}
            onClick={() => {
              if (!disabled && !open) {
                setOpen(true)
              }
            }}
          >
            <input
              ref={inputRef}
              type="text"
              disabled={disabled}
              value={displayValue}
              placeholder={placeholder}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setHighlightedIndex(0)
                if (!open) setOpen(true)
              }}
              onFocus={() => {
                if (!open) setOpen(true)
              }}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-0 p-0 text-xs text-foreground placeholder:text-muted-foreground outline-none ring-0 focus:outline-none focus:ring-0 select-text"
            />
            <ChevronDown
              className={cn(
                "size-3.5 text-muted-foreground hover:text-foreground shrink-0 transition-transform duration-200 cursor-pointer ml-1",
                open && "rotate-180"
              )}
              onClick={(e) => {
                e.stopPropagation()
                if (!disabled) {
                  handleOpenChange(!open)
                }
              }}
            />
          </div>
        )}
      />

      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={4}
        initialFocus={false}
        className="w-(--anchor-width) min-w-[200px] p-1 bg-popover text-popover-foreground border border-border shadow-lg rounded-md overflow-hidden z-50 max-h-60 overflow-y-auto"
      >
        {filteredOptions.length === 0 ? (
          <div className="py-3 px-2 text-center text-xs text-muted-foreground">
            Tidak ada pilihan yang cocok
          </div>
        ) : (
          <div className="flex flex-col py-0.5">
            {filteredOptions.map((option, index) => {
              const isSelected = option.value === value
              const isHighlighted = index === highlightedIndex

              return (
                <div
                  key={option.value}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(e) => {
                    e.preventDefault()
                    handleSelect(option.value)
                  }}
                  className={cn(
                    "relative flex items-center justify-between px-2.5 py-1.5 text-xs rounded-sm cursor-pointer select-none transition-colors",
                    isHighlighted ? "bg-muted text-foreground font-medium" : "text-foreground hover:bg-muted/60",
                    isSelected && "font-semibold"
                  )}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected && (
                    <Check className="size-3.5 text-emerald-600 shrink-0 ml-2" />
                  )}
                </div>
              )
            })}

            {/* Odoo style footer jika opsi banyak atau sedang difilter */}
            {options.length > 5 && (
              <div className="mt-1 pt-1 border-t border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground flex items-center justify-between">
                <span className="text-muted-foreground/90">
                  {filteredOptions.length} dari {options.length} pilihan
                </span>
                <span className="text-[10px] text-muted-foreground/70 font-mono">
                  Ketik untuk menyaring
                </span>
              </div>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}

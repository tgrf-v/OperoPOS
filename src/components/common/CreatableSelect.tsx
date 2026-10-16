import * as React from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChevronDown, Check, Plus, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

export interface CreatableSelectOption {
  value: string
  label: string
}

export interface CreatableSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: CreatableSelectOption[]
  onCreateOption?: (name: string) => Promise<string | void> | string | void
  placeholder?: string
  className?: string
  disabled?: boolean
  labelCreate?: string
}

/**
 * Komponen Creatable Select (Dropdown Pencarian Dinamis ala Odoo ERP).
 * - Mendukung pencarian instan pada opsi yang ada.
 * - Jika kata kunci belum ada, menampilkan tombol aksi cepat "+ Buat [Nama]".
 * - Pembuatan opsi baru langsung tersimpan secara permanen dan terpilih otomatis.
 * - Navigasi keyboard penuh (Panah Bawah, Panah Atas, Enter, Escape).
 * - Sesuai standar desain: latar putih solid (bg-card), border tipis, tanpa gradasi atau emoji.
 */
export function CreatableSelect({
  value,
  onValueChange,
  options,
  onCreateOption,
  placeholder = "Pilih atau ketik kategori...",
  className,
  disabled = false,
  labelCreate = "Buat",
}: CreatableSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [highlightedIndex, setHighlightedIndex] = React.useState(0)
  const [isCreating, setIsCreating] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Opsi terpilih saat ini
  const selectedOption = React.useMemo(() => {
    return options.find((opt) => opt.value === value)
  }, [options, value])

  // Nilai teks tampilan di dalam input trigger
  const displayValue = open ? searchQuery : (selectedOption?.label || value || "")

  // Filter opsi sesuai input pencarian
  const filteredOptions = React.useMemo(() => {
    if (!searchQuery.trim()) return options
    const query = searchQuery.toLowerCase().trim()
    return options.filter((opt) => opt.label.toLowerCase().includes(query))
  }, [options, searchQuery])

  // Cek apakah teks yang diketik belum ada di opsi (case-insensitive)
  const canCreate = React.useMemo(() => {
    if (!onCreateOption) return false
    const trimmed = searchQuery.trim()
    if (!trimmed) return false
    const exactMatch = options.some(
      (opt) => opt.label.toLowerCase() === trimmed.toLowerCase()
    )
    return !exactMatch
  }, [options, searchQuery, onCreateOption])

  // Total item yang bisa dinavigasi (opsi yang difilter + tombol Buat jika ada)
  const totalNavigableItems = filteredOptions.length + (canCreate ? 1 : 0)
  const createItemIndex = canCreate ? filteredOptions.length : -1

  const handleOpenChange = (nextOpen: boolean) => {
    if (disabled || isCreating) return
    setOpen(nextOpen)
    if (nextOpen) {
      setSearchQuery("")
      setHighlightedIndex(0)
      setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      }, 30)
    } else {
      setSearchQuery("")
    }
  }

  const handleSelect = (val: string) => {
    onValueChange(val)
    setOpen(false)
    setSearchQuery("")
  }

  const handleCreate = async () => {
    const trimmed = searchQuery.trim()
    if (!trimmed || !onCreateOption || isCreating) return

    try {
      setIsCreating(true)
      const createdResult = await onCreateOption(trimmed)
      const finalValue = typeof createdResult === "string" ? createdResult : trimmed
      onValueChange(finalValue)
      setOpen(false)
      setSearchQuery("")
    } catch (err) {
      console.error("Gagal membuat opsi baru:", err)
    } finally {
      setIsCreating(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled || isCreating) return

    if (!open) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault()
        setOpen(true)
      }
      return
    }

    if (e.key === "ArrowDown") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1 < totalNavigableItems ? prev + 1 : 0))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 >= 0 ? prev - 1 : totalNavigableItems - 1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      if (canCreate && highlightedIndex === createItemIndex) {
        handleCreate()
      } else if (filteredOptions[highlightedIndex]) {
        handleSelect(filteredOptions[highlightedIndex].value)
      } else if (canCreate) {
        handleCreate()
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
              "group relative flex items-center w-full h-9 rounded-md border border-input bg-card px-2.5 text-xs shadow-xs transition-colors cursor-text",
              "focus-within:border-foreground focus-within:ring-0",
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
              disabled={disabled || isCreating}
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
            {isCreating ? (
              <Loader2 className="size-3.5 text-emerald-600 animate-spin shrink-0 ml-1" />
            ) : (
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
            )}
          </div>
        )}
      />

      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={4}
        initialFocus={false}
        className="w-(--anchor-width) min-w-[220px] p-1 bg-popover text-popover-foreground border border-border shadow-lg rounded-md overflow-hidden z-[100] max-h-60 overflow-y-auto"
      >
        <div className="flex flex-col py-0.5">
          {/* Opsi yang cocok */}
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

          {filteredOptions.length === 0 && !canCreate && (
            <div className="py-3 px-2 text-center text-xs text-muted-foreground">
              Tidak ada pilihan yang cocok
            </div>
          )}

          {/* Opsi Cepat: Buat [Nama Kategori] */}
          {canCreate && (
            <div
              onMouseEnter={() => setHighlightedIndex(createItemIndex)}
              onMouseDown={(e) => {
                e.preventDefault()
                handleCreate()
              }}
              className={cn(
                "flex items-center gap-2 px-2.5 py-2 mt-1 rounded-sm text-xs font-semibold cursor-pointer select-none transition-colors border-t border-border/60",
                highlightedIndex === createItemIndex
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 font-bold"
                  : "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/15"
              )}
            >
              <Plus className="size-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">
                {labelCreate} &quot;{searchQuery.trim()}&quot;
              </span>
            </div>
          )}

          {/* Footer Keterangan Singkat jika opsi banyak */}
          {options.length > 5 && !canCreate && (
            <div className="mt-1 pt-1 border-t border-border/60 px-2.5 py-1 text-[11px] text-muted-foreground flex items-center justify-between">
              <span className="text-muted-foreground/90">
                {filteredOptions.length} dari {options.length} pilihan
              </span>
              <span className="text-[10px] text-muted-foreground/70 font-mono">
                Ketik untuk mencari
              </span>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

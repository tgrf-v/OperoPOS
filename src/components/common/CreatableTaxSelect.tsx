import * as React from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Percent, Check, Plus, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { type TaxOption, DEFAULT_TAX_OPTIONS } from "@/lib/taxUtils"

interface CreatableTaxSelectProps {
  value: number
  onValueChange: (rate: number, taxOption?: TaxOption) => void
  availableTaxes?: TaxOption[]
  onAddTaxOption?: (newTax: TaxOption) => void
  className?: string
  disabled?: boolean
}

/**
 * Dropdown Pajak Dinamis ala Odoo (many2many_tax_tags / Creatable Tax Select).
 * Pengguna dapat memilih opsi pajak yang ada atau mengetikkan angka pajak baru (misal 11%).
 * Nilai yang baru diketik akan otomatis tersimpan ke daftar opsi pajak (localStorage/state).
 */
export function CreatableTaxSelect({
  value,
  onValueChange,
  availableTaxes = DEFAULT_TAX_OPTIONS,
  onAddTaxOption,
  className,
  disabled = false,
}: CreatableTaxSelectProps) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  // Temukan objek pajak terpilih
  const currentTax = React.useMemo(() => {
    return availableTaxes.find((t) => t.rate === value)
  }, [availableTaxes, value])

  // Filter daftar opsi sesuai yang diketik
  const filteredTaxes = React.useMemo(() => {
    if (!inputValue.trim()) return availableTaxes
    const query = inputValue.toLowerCase().replace(/%/g, "").trim()
    return availableTaxes.filter(
      (t) =>
        t.name.toLowerCase().includes(query) ||
        String(t.rate).includes(query)
    )
  }, [availableTaxes, inputValue])

  // Cek apakah angka yang diketik bisa dibuat opsi baru
  const numericInput = React.useMemo(() => {
    const cleaned = inputValue.replace(/[^0-9.]/g, "").trim()
    if (!cleaned) return null
    const num = parseFloat(cleaned)
    return isNaN(num) ? null : num
  }, [inputValue])

  const canCreateNew = React.useMemo(() => {
    if (numericInput === null) return false
    // Jangan izinkan jika sudah persis sama dengan yang ada
    const alreadyExists = availableTaxes.some((t) => t.rate === numericInput)
    return !alreadyExists
  }, [availableTaxes, numericInput])

  const handleSelectTax = (tax: TaxOption) => {
    onValueChange(tax.rate, tax)
    setOpen(false)
    setInputValue("")
  }

  const handleCreateTax = () => {
    if (numericInput === null) return
    const newTax: TaxOption = {
      id: `tax-custom-${Date.now()}`,
      name: `PPN ${numericInput}%`,
      rate: numericInput,
    }
    onAddTaxOption?.(newTax)
    onValueChange(numericInput, newTax)
    setOpen(false)
    setInputValue("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      if (canCreateNew) {
        handleCreateTax()
      } else if (filteredTaxes.length > 0) {
        handleSelectTax(filteredTaxes[0])
      }
    } else if (e.key === "Escape") {
      setOpen(false)
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-between gap-1.5 px-2 py-1 h-8 rounded-md border border-input bg-card text-xs font-mono transition-colors",
          "hover:bg-muted/20 focus:outline-none focus:ring-1 focus:ring-ring text-left min-w-[90px] w-full cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <div className="flex items-center gap-1 min-w-0">
          <Percent className="size-3 text-muted-foreground shrink-0" />
          <span className="truncate font-medium text-foreground">
            {currentTax ? currentTax.name : `${value}%`}
          </span>
        </div>
        <ChevronDown className="size-3 text-muted-foreground shrink-0" />
      </PopoverTrigger>

      <PopoverContent
        align="start"
        side="bottom"
        sideOffset={4}
        className="w-56 p-2 rounded-lg border border-border bg-popover text-popover-foreground shadow-md z-50 text-xs"
      >
        {/* Input untuk mengetik persentase pajak baru */}
        <div className="relative mb-2">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ketik pajak (misal 11%)..."
            autoFocus
            className="w-full h-8 px-2.5 pr-7 rounded-md border border-input bg-muted/20 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring font-mono"
          />
          <Percent className="size-3 text-muted-foreground absolute right-2.5 top-2.5 pointer-events-none" />
        </div>

        {/* Tombol Buat Opsi Pajak Baru (Pinned di atas opsi) */}
        {canCreateNew && (
          <button
            type="button"
            onClick={handleCreateTax}
            className="w-full flex items-center gap-1.5 px-2.5 py-2 mb-1.5 rounded-md text-left text-xs bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/20 font-semibold border border-emerald-600/20 transition-colors cursor-pointer"
          >
            <Plus className="size-3.5 shrink-0 text-emerald-600" />
            <span className="truncate">Simpan & Pilih PPN {numericInput}%</span>
          </button>
        )}

        {/* Daftar opsi pajak yang tersedia */}
        <div className="max-h-36 overflow-y-auto space-y-1">
          {filteredTaxes.map((tax) => {
            const isSelected = tax.rate === value
            return (
              <button
                key={tax.id}
                type="button"
                onClick={() => handleSelectTax(tax)}
                className={cn(
                  "w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-left transition-colors font-mono cursor-pointer",
                  isSelected
                    ? "bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 font-semibold"
                    : "text-foreground hover:bg-muted/50"
                )}
              >
                <span>{tax.name}</span>
                {isSelected && <Check className="size-3.5 text-emerald-600" />}
              </button>
            )
          })}

          {filteredTaxes.length === 0 && !canCreateNew && (
            <div className="px-2 py-2 text-center text-muted-foreground text-[11px]">
              Tidak ada opsi pajak yang cocok
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

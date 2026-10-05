export interface TaxOption {
  id: string
  name: string
  rate: number
}

const STORAGE_KEY = "operopos_custom_taxes"

export const DEFAULT_TAX_OPTIONS: TaxOption[] = [
  { id: "tax-0", name: "Bebas Pajak (0%)", rate: 0 },
  { id: "tax-11", name: "PPN 11%", rate: 11 },
  { id: "tax-12", name: "PPN 12%", rate: 12 },
]

export function getStoredTaxOptions(): TaxOption[] {
  if (typeof window === "undefined") return DEFAULT_TAX_OPTIONS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_TAX_OPTIONS
    const parsed = JSON.parse(raw) as TaxOption[]
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
    }
  } catch {
    // fallback
  }
  return DEFAULT_TAX_OPTIONS
}

export function saveStoredTaxOptions(taxes: TaxOption[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(taxes))
  } catch {
    // ignore
  }
}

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

import { settingsService } from "@/services/settingsService"

export function getStoredTaxOptions(): TaxOption[] {
  let list = DEFAULT_TAX_OPTIONS
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as TaxOption[]
        if (Array.isArray(parsed) && parsed.length > 0) {
          list = parsed
        }
      }
    } catch {
      // fallback
    }
  }

  try {
    const s = settingsService.getSettings()
    const pRate = s.purchasing?.defaultPurchaseTaxRate
    const sRate = s.purchasing?.defaultSalesTaxRate
    const rates = [pRate, sRate].filter((r) => r !== undefined && r > 0) as number[]
    for (const r of rates) {
      if (!list.some((item) => item.rate === r)) {
        list = [...list, { id: `tax-${r}`, name: `PPN ${r}%`, rate: r }]
      }
    }
  } catch {}

  return list
}

export function saveStoredTaxOptions(taxes: TaxOption[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(taxes))
  } catch {
    // ignore
  }
}

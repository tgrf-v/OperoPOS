import { memoryCache } from "./cache"

export type CashAccountType = "drawer" | "bank" | "qris"

export interface CashMutation {
  id: string
  date: string // ISO string
  referenceNumber: string
  description: string
  account: CashAccountType
  type: "in" | "out"
  amount: number
  balanceAfter: number
  category:
    | "initial_balance"
    | "pos_sale"
    | "petty_cash_out"
    | "cash_in"
    | "bill_payment"
    | "reconciliation"
    | "customer_payment"
  notes?: string
  author?: string
}

export interface CashBankBalances {
  drawer: number
  bank: number
  qris: number
  total: number
}

const STORAGE_KEY = "opero_cash_mutations_v2"

// Bersihkan data sampah versi lama jika ada di browser
try {
  if (typeof window !== "undefined" && window.localStorage) {
    localStorage.removeItem("opero_cash_mutations")
  }
} catch {}

const initialDefaultMutations: CashMutation[] = []


function recalculateRunningBalances(mutations: CashMutation[]): CashMutation[] {
  // Sort asc by date for running balance calculation
  const sorted = [...mutations].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  const accountBalances: Record<CashAccountType, number> = {
    drawer: 0,
    bank: 0,
    qris: 0,
  }

  const computed = sorted.map((item) => {
    if (item.type === "in") {
      accountBalances[item.account] += item.amount
    } else {
      accountBalances[item.account] -= item.amount
    }
    return {
      ...item,
      balanceAfter: accountBalances[item.account],
    }
  })

  // Return sorted descending (newest first) for UI display
  return computed.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
}

export const cashBankService = {
  async getMutations(filter?: {
    account?: CashAccountType | "all"
    startDate?: string
    endDate?: string
  }): Promise<CashMutation[]> {
    const cached = memoryCache.get<CashMutation[]>("cash_mutations")
    let list: CashMutation[] = cached || []

    if (!cached || cached.length === 0) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed) && parsed.length > 0) {
            list = recalculateRunningBalances(parsed)
          }
        }
      } catch {}

      if (list.length === 0) {
        list = recalculateRunningBalances(initialDefaultMutations)
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
        } catch {}
      }
      memoryCache.set("cash_mutations", list)
    }

    let filtered = [...list]

    if (filter?.account && filter.account !== "all") {
      filtered = filtered.filter((m) => m.account === filter.account)
    }

    if (filter?.startDate) {
      const start = new Date(`${filter.startDate}T00:00:00`)
      filtered = filtered.filter((m) => new Date(m.date) >= start)
    }

    if (filter?.endDate) {
      const end = new Date(`${filter.endDate}T23:59:59`)
      filtered = filtered.filter((m) => new Date(m.date) <= end)
    }

    return filtered
  },

  async getBalances(): Promise<CashBankBalances> {
    const mutations = await this.getMutations()
    const balances: CashBankBalances = {
      drawer: 0,
      bank: 0,
      qris: 0,
      total: 0,
    }

    // Hitung saldo kumulatif per akun
    for (const m of mutations) {
      const val = m.type === "in" ? m.amount : -m.amount
      balances[m.account] += val
    }

    balances.total = balances.drawer + balances.bank + balances.qris
    return balances
  },

  async addMutation(
    data: Omit<CashMutation, "id" | "balanceAfter">
  ): Promise<CashMutation> {
    const current = await this.getMutations()
    const newMutation: CashMutation = {
      ...data,
      id: `mut-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      balanceAfter: 0,
    }

    const updated = recalculateRunningBalances([newMutation, ...current])
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {}
    memoryCache.set("cash_mutations", updated)
    const computedNew = updated.find((m) => m.id === newMutation.id)
    return computedNew || newMutation
  },

  // Fitur Tarik Kas / Setor Kas dari POS Terminal Kasir
  async recordPettyCash(
    type: "in" | "out",
    amount: number,
    notes: string,
    cashierName: string,
    _registerId?: string
  ): Promise<CashMutation> {
    const isOut = type === "out"
    const refCode = isOut ? "CSH/OUT" : "CSH/IN"
    const timestamp = Date.now().toString().slice(-4)
    const refNumber = `${refCode}/${new Date().toISOString().slice(0, 10).replace(/-/g, "")}/${timestamp}`

    const description = isOut
      ? notes || "Tarik Kas Operasional"
      : notes || "Setor Kas Tambah Modal"

    return this.addMutation({
      date: new Date().toISOString(),
      referenceNumber: refNumber,
      description,
      account: "drawer",
      type: isOut ? "out" : "in",
      amount,
      category: isOut ? "petty_cash_out" : "cash_in",
      notes,
      author: cashierName || "Kasir Apotek",
    })
  },

  // Fitur "Cocokkan Saldo" / Rekonsiliasi Kas & Bank
  async reconcileAccount(
    account: CashAccountType,
    physicalBalance: number,
    notes?: string,
    userName?: string
  ): Promise<{ adjustmentMutation?: CashMutation; difference: number }> {
    const balances = await this.getBalances()
    const systemBalance = balances[account]
    const difference = physicalBalance - systemBalance

    if (Math.abs(difference) === 0) {
      return { difference: 0 }
    }

    const isSurplus = difference > 0
    const absDiff = Math.abs(difference)
    const accountNames: Record<CashAccountType, string> = {
      drawer: "Kas Laci POS",
      bank: "Bank Operasional",
      qris: "QRIS / EDC",
    }

    const refNumber = `REK/${new Date().toISOString().slice(0, 10).replace(/-/g, "")}/${Date.now().toString().slice(-4)}`
    const description = `Penyesuaian Rekonsiliasi ${accountNames[account]} (${isSurplus ? "Lebih Kas" : "Kurang Kas"})`

    const adjustment = await this.addMutation({
      date: new Date().toISOString(),
      referenceNumber: refNumber,
      description,
      account,
      type: isSurplus ? "in" : "out",
      amount: absDiff,
      category: "reconciliation",
      notes: notes || `Selisih fisik riil Rp ${physicalBalance.toLocaleString("id-ID")} vs sistem Rp ${systemBalance.toLocaleString("id-ID")}`,
      author: userName || "Kasir Apotek",
    })

    return { adjustmentMutation: adjustment, difference }
  },
}

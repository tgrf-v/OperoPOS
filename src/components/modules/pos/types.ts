export interface PosRegister {
  id: string
  name: string
  status: "opened" | "closed"
  responsibleId: string
  responsibleName: string
  lastClosingDate: string
  lastClosingBalance: number
  currentSessionId?: string
  currentOpeningBalance?: number
  currentSessionStartedAt?: string
}

export interface PosSession {
  id: string
  registerId: string
  registerName: string
  responsibleName: string
  openingDate: string
  openingBalance: number
  closingDate?: string
  closingBalance?: number
  totalSales: number
  status: "opened" | "closed"
}

import type { Product } from "@/data/mockData"

export interface SalesDataPoint {
  date: string
  amount: number
  ordersCount?: number
}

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
  todaySales?: number
  todayOrdersCount?: number
  salesHistory?: SalesDataPoint[]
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

export interface OrderItem {
  product: Product
  qty: number
  discountPercent: number
  unitPrice: number
}

export type PricingMode = "non_resep" | "resep"

export interface PosOrder {
  id: string
  orderNumber: string
  createdAt: string
  customerName: string
  pricingMode?: PricingMode
  note?: string
  items: OrderItem[]
  selectedItemIndex?: number
}


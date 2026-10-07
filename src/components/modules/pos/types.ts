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


export type PaymentMethodType =
  | "cash"
  | "qris"
  | "transfer"
  | "halodoc"
  | "bu_doctor"
  | "bu_apotek"

export interface PosPaymentRecord {
  id: string
  paymentDate: string
  orderNumber: string
  receiptNumber: string
  method: PaymentMethodType
  methodLabel: string
  amount: number
  cashierName: string
  sessionId?: string
  status: "completed" | "reversed"
}

export interface PosSession {
  id: string
  sessionNumber: string
  registerId: string
  registerName: string
  responsibleName: string
  openingDate: string
  openingBalance: number
  closingDate?: string
  closingBalance?: number
  cashSales: number
  nonCashSales: number
  totalSales: number
  difference?: number
  ordersCount: number
  status: "opened" | "closed"
  notes?: string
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
  totalAmount?: number
  paymentMethod?: PaymentMethodType
  status?: "draft" | "paid" | "cancelled"
  cashierName?: string
  sessionId?: string
}


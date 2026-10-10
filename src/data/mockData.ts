// Tipe Data dan Model Master OperoPOS
export interface Product {
  id: string
  sku: string
  barcode: string
  name: string
  category: string
  uom: string // Unit of Measure (Strip, Botol, Box, Tablet, Tube, Pcs)
  buyPrice: number // Modal (Harga beli PBF)
  buyPriceWithPpn?: number // Modal x PPN (11%)
  marginPercent?: number // Margin non-resep (%)
  sellPrice: number // Harga jual satuan (non-resep)
  marginPrescriptionPercent?: number // Margin resep (%)
  prescriptionPrice?: number // Harga resep (dengan resep dokter)
  stock: number
  minStock: number
  maxStock: number
  location: string
  expiryDate?: string
  status: "available" | "low_stock" | "out_of_stock"
}

export interface Contact {
  id: string
  name: string
  isCompany: boolean
  role: "customer" | "vendor" | "both"
  email: string
  phone: string
  city: string
  address: string
  taxId?: string // NPWP
  bankName?: string
  bankAccount?: string
  totalTransactions: number
  status: "active" | "inactive"
}

export interface PurchaseOrderItem {
  id: string
  productId: string
  productName: string
  orderedQty: number
  receivedQty: number
  billedQty: number
  uom: string
  unitPrice: number
  subtotal: number
}

export interface PurchaseOrder {
  id: string
  orderNumber: string
  vendorId: string
  vendorName: string
  orderDate: string
  expectedArrival: string
  items: PurchaseOrderItem[]
  totalAmount: number
  status: "draft" | "sent" | "po_confirmed" | "done" | "cancelled"
  receiptStatus: "pending" | "partial" | "received"
  billingStatus: "no_bill" | "partial" | "billed"
}

export interface StockReceipt {
  id: string
  receiptNumber: string
  poNumber: string
  vendorName: string
  date: string
  status: "ready" | "done" | "backorder"
  items: {
    productId: string
    productName: string
    demandQty: number
    doneQty: number
    uom: string
    batchNumber?: string
    expiryDate?: string
  }[]
  isBilled?: boolean
}

export interface StockAdjustmentItem {
  id: string
  productId: string
  productName: string
  sku: string
  location: string
  onHandQty: number
  countedQty: number
  difference: number
  uom: string
}

export interface Invoice {
  id: string
  invoiceNumber: string
  type: "customer_invoice" | "vendor_bill"
  partnerName: string
  invoiceDate: string
  dueDate: string
  totalAmount: number
  paidAmount: number
  status: "draft" | "posted" | "paid" | "partial" | "cancelled"
  paymentMethod?: string
  threeWayMatched?: boolean
}

export interface Employee {
  id: string
  employeeCode: string
  name: string
  jobTitle: string
  department: string
  managerId?: string
  managerName?: string
  email: string
  phone: string
  pin?: string
  role: "admin" | "pharmacist" | "cashier" | "warehouse" | (string & {})
  status: "active" | "on_leave"
}

export const initialCategories = [
  "Semua Kategori",
  "Obat Bebas",
  "Obat Bebas Terbatas",
  "Obat Keras",
  "Sirup & Suspensi",
  "Suplemen & Vitamin",
  "Alat Kesehatan & Medis",
]

// Seluruh data awal kini kosong murni (tanpa dummy). Data dimuat dari Supabase & in-memory cache.
export const initialProducts: Product[] = []
export const initialContacts: Contact[] = []
export const initialPurchaseOrders: PurchaseOrder[] = []
export const initialStockReceipts: StockReceipt[] = []
export const initialStockAdjustments: StockAdjustmentItem[] = []
export const initialInvoices: Invoice[] = []
export const initialEmployees: Employee[] = []

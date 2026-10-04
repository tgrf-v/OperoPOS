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
  }[]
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
  pin: string
  role: "admin" | "pharmacist" | "cashier" | "warehouse"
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

export const initialProducts: Product[] = [
  {
    id: "prod-1",
    sku: "MED-00101",
    barcode: "8992345100012",
    name: "Paracetamol 500mg Tablet",
    category: "Obat Bebas",
    uom: "Strip",
    buyPrice: 4200,
    buyPriceWithPpn: 4662,
    marginPercent: 39,
    sellPrice: 6500,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 5828,
    stock: 140,
    minStock: 30,
    maxStock: 300,
    location: "Rak A-01",
    status: "available",
  },
  {
    id: "prod-2",
    sku: "MED-00102",
    barcode: "8992345100029",
    name: "Amoxicillin 500mg Kapsul",
    category: "Obat Keras",
    uom: "Strip",
    buyPrice: 12500,
    buyPriceWithPpn: 13875,
    marginPercent: 30,
    sellPrice: 18000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 17344,
    stock: 12,
    minStock: 25,
    maxStock: 150,
    location: "Rak B-03",
    status: "low_stock",
  },
  {
    id: "prod-3",
    sku: "MED-00103",
    barcode: "8992345100036",
    name: "Antasida Doen Tablet Kunyah",
    category: "Obat Bebas",
    uom: "Strip",
    buyPrice: 3100,
    buyPriceWithPpn: 3441,
    marginPercent: 45,
    sellPrice: 5000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 4301,
    stock: 85,
    minStock: 20,
    maxStock: 200,
    location: "Rak A-02",
    status: "available",
  },
  {
    id: "prod-4",
    sku: "MED-00104",
    barcode: "8992345100043",
    name: "Cetirizine 10mg Tablet",
    category: "Obat Keras",
    uom: "Strip",
    buyPrice: 8500,
    buyPriceWithPpn: 9435,
    marginPercent: 32,
    sellPrice: 12500,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 11794,
    stock: 4,
    minStock: 15,
    maxStock: 100,
    location: "Rak B-01",
    status: "low_stock",
  },
  {
    id: "prod-5",
    sku: "MED-00105",
    barcode: "8992345100050",
    name: "Vitamin C 500mg Botol",
    category: "Suplemen & Vitamin",
    uom: "Botol",
    buyPrice: 32000,
    buyPriceWithPpn: 35520,
    marginPercent: 27,
    sellPrice: 45000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 44400,
    stock: 0,
    minStock: 10,
    maxStock: 60,
    location: "Rak D-02",
    status: "out_of_stock",
  },
  {
    id: "prod-6",
    sku: "MED-00106",
    barcode: "8992345100067",
    name: "Ibuprofen 400mg Kaplet",
    category: "Obat Bebas Terbatas",
    uom: "Strip",
    buyPrice: 5200,
    buyPriceWithPpn: 5772,
    marginPercent: 39,
    sellPrice: 8000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 7215,
    stock: 62,
    minStock: 20,
    maxStock: 150,
    location: "Rak A-04",
    status: "available",
  },
  {
    id: "prod-7",
    sku: "MED-00107",
    barcode: "8992345100074",
    name: "Omeprazole 20mg Kapsul",
    category: "Obat Keras",
    uom: "Strip",
    buyPrice: 15000,
    buyPriceWithPpn: 16650,
    marginPercent: 32,
    sellPrice: 22000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 20813,
    stock: 35,
    minStock: 15,
    maxStock: 100,
    location: "Rak B-04",
    status: "available",
  },
  {
    id: "prod-8",
    sku: "MED-00108",
    barcode: "8992345100081",
    name: "Kasa Steril 16x16cm Kotak",
    category: "Alat Kesehatan & Medis",
    uom: "Kotak",
    buyPrice: 6500,
    buyPriceWithPpn: 7215,
    marginPercent: 32,
    sellPrice: 9500,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 9019,
    stock: 50,
    minStock: 15,
    maxStock: 80,
    location: "Rak E-01",
    status: "available",
  },
  {
    id: "prod-9",
    sku: "MED-00109",
    barcode: "8992345100098",
    name: "Sanmol Sirup Anak 60ml",
    category: "Sirup & Suspensi",
    uom: "Botol",
    buyPrice: 18000,
    buyPriceWithPpn: 19980,
    marginPercent: 23,
    sellPrice: 24500,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 24975,
    stock: 28,
    minStock: 10,
    maxStock: 70,
    location: "Rak C-02",
    status: "available",
  },
  {
    id: "prod-10",
    sku: "MED-00110",
    barcode: "8992345100104",
    name: "Betadine Antiseptik 30ml",
    category: "Obat Bebas Terbatas",
    uom: "Botol",
    buyPrice: 24000,
    buyPriceWithPpn: 26640,
    marginPercent: 20,
    sellPrice: 32000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 33300,
    stock: 19,
    minStock: 8,
    maxStock: 50,
    location: "Rak C-01",
    status: "available",
  },
  {
    id: "prod-11",
    sku: "MED-00111",
    barcode: "8992345100111",
    name: "Cefixime 100mg Kapsul",
    category: "Obat Keras",
    uom: "Strip",
    buyPrice: 28000,
    buyPriceWithPpn: 31080,
    marginPercent: 25,
    sellPrice: 39000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 38850,
    stock: 15,
    minStock: 10,
    maxStock: 60,
    location: "Rak B-05",
    status: "available",
  },
  {
    id: "prod-12",
    sku: "MED-00112",
    barcode: "8992345100128",
    name: "Masker Medis 3-Ply Earloop",
    category: "Alat Kesehatan & Medis",
    uom: "Kotak",
    buyPrice: 19000,
    buyPriceWithPpn: 21090,
    marginPercent: 33,
    sellPrice: 28000,
    marginPrescriptionPercent: 25,
    prescriptionPrice: 26363,
    stock: 45,
    minStock: 15,
    maxStock: 120,
    location: "Rak E-03",
    status: "available",
  },
]

export const initialContacts: Contact[] = [
  {
    id: "cont-1",
    name: "PT Kimia Farma Trading & Distribution",
    isCompany: true,
    role: "vendor",
    email: "order@kftd.co.id",
    phone: "021-3847709",
    city: "Jakarta Pusat",
    address: "Jl. Budi Utomo No. 1, Pasar Baru",
    taxId: "01.001.600.4-051.000",
    bankName: "Bank Mandiri",
    bankAccount: "123-00-9876543-1",
    totalTransactions: 28,
    status: "active",
  },
  {
    id: "cont-2",
    name: "PT Kalbe Farma Tbk",
    isCompany: true,
    role: "vendor",
    email: "sales.pharma@kalbe.co.id",
    phone: "021-4287388",
    city: "Jakarta Timur",
    address: "Kawasan Industri Pulo Gadung, Jl. Letjen Suprapto Kav. 4",
    taxId: "01.324.502.8-007.000",
    bankName: "BCA",
    bankAccount: "206-300-1122",
    totalTransactions: 35,
    status: "active",
  },
  {
    id: "cont-3",
    name: "PT Sanbe Farma",
    isCompany: true,
    role: "vendor",
    email: "distribusi@sanbe-farma.com",
    phone: "022-6011400",
    city: "Bandung",
    address: "Jl. Tamansari No. 10, Tamansari",
    taxId: "01.123.456.7-428.000",
    bankName: "BNI",
    bankAccount: "009-8765-4321",
    totalTransactions: 19,
    status: "active",
  },
  {
    id: "cont-4",
    name: "Klinik Pratama Sehat Mandiri",
    isCompany: true,
    role: "customer",
    email: "pengadaan@kliniksehat.com",
    phone: "0812-9988-7766",
    city: "Bekasi",
    address: "Jl. KH Noer Ali No. 88, Kalimalang",
    taxId: "02.445.667.8-407.000",
    totalTransactions: 14,
    status: "active",
  },
  {
    id: "cont-5",
    name: "dr. Hendra Kusuma, Sp.A",
    isCompany: false,
    role: "customer",
    email: "dr.hendra@gmail.com",
    phone: "0813-1122-3344",
    city: "Jakarta Selatan",
    address: "Praktek Dokter Jl. Fatmawati No. 12",
    totalTransactions: 22,
    status: "active",
  },
  {
    id: "cont-6",
    name: "Ibu Siti Rahmawati (Member)",
    isCompany: false,
    role: "customer",
    email: "siti.rahmawati@gmail.com",
    phone: "0857-4433-2211",
    city: "Tangerang Selatan",
    address: "Perum Bintaro Jaya Sektor 9 Blok H-4",
    totalTransactions: 48,
    status: "active",
  },
]

export const initialPurchaseOrders: PurchaseOrder[] = [
  {
    id: "po-1",
    orderNumber: "PO/2026/10/0001",
    vendorId: "cont-1",
    vendorName: "PT Kimia Farma Trading & Distribution",
    orderDate: "2026-10-01",
    expectedArrival: "2026-10-03",
    items: [
      {
        id: "poi-1",
        productId: "prod-2",
        productName: "Amoxicillin 500mg Kapsul",
        orderedQty: 50,
        receivedQty: 50,
        billedQty: 50,
        uom: "Strip",
        unitPrice: 12500,
        subtotal: 625000,
      },
      {
        id: "poi-2",
        productId: "prod-4",
        productName: "Cetirizine 10mg Tablet",
        orderedQty: 40,
        receivedQty: 40,
        billedQty: 40,
        uom: "Strip",
        unitPrice: 8500,
        subtotal: 340000,
      },
    ],
    totalAmount: 965000,
    status: "done",
    receiptStatus: "received",
    billingStatus: "billed",
  },
  {
    id: "po-2",
    orderNumber: "PO/2026/10/0002",
    vendorId: "cont-2",
    vendorName: "PT Kalbe Farma Tbk",
    orderDate: "2026-10-01",
    expectedArrival: "2026-10-04",
    items: [
      {
        id: "poi-3",
        productId: "prod-5",
        productName: "Vitamin C 500mg Botol",
        orderedQty: 30,
        receivedQty: 0,
        billedQty: 0,
        uom: "Botol",
        unitPrice: 32000,
        subtotal: 960000,
      },
      {
        id: "poi-4",
        productId: "prod-7",
        productName: "Omeprazole 20mg Kapsul",
        orderedQty: 40,
        receivedQty: 0,
        billedQty: 0,
        uom: "Strip",
        unitPrice: 15000,
        subtotal: 600000,
      },
    ],
    totalAmount: 1560000,
    status: "po_confirmed",
    receiptStatus: "pending",
    billingStatus: "no_bill",
  },
  {
    id: "po-3",
    orderNumber: "PO/2026/09/0089",
    vendorId: "cont-3",
    vendorName: "PT Sanbe Farma",
    orderDate: "2026-09-28",
    expectedArrival: "2026-10-02",
    items: [
      {
        id: "poi-5",
        productId: "prod-9",
        productName: "Sanmol Sirup Anak 60ml",
        orderedQty: 20,
        receivedQty: 20,
        billedQty: 0,
        uom: "Botol",
        unitPrice: 18000,
        subtotal: 360000,
      },
    ],
    totalAmount: 360000,
    status: "po_confirmed",
    receiptStatus: "received",
    billingStatus: "no_bill",
  },
]

export const initialStockReceipts: StockReceipt[] = [
  {
    id: "rec-1",
    receiptNumber: "WH/IN/2026/00101",
    poNumber: "PO/2026/10/0001",
    vendorName: "PT Kimia Farma Trading & Distribution",
    date: "2026-10-01",
    status: "done",
    items: [
      {
        productId: "prod-2",
        productName: "Amoxicillin 500mg Kapsul",
        demandQty: 50,
        doneQty: 50,
        uom: "Strip",
      },
      {
        productId: "prod-4",
        productName: "Cetirizine 10mg Tablet",
        demandQty: 40,
        doneQty: 40,
        uom: "Strip",
      },
    ],
  },
  {
    id: "rec-2",
    receiptNumber: "WH/IN/2026/10/00102",
    poNumber: "PO/2026/10/0002",
    vendorName: "PT Kalbe Farma Tbk",
    date: "2026-10-01",
    status: "ready",
    items: [
      {
        productId: "prod-5",
        productName: "Vitamin C 500mg Botol",
        demandQty: 30,
        doneQty: 0,
        uom: "Botol",
      },
      {
        productId: "prod-7",
        productName: "Omeprazole 20mg Kapsul",
        demandQty: 40,
        doneQty: 0,
        uom: "Strip",
      },
    ],
  },
]

export const initialStockAdjustments: StockAdjustmentItem[] = [
  {
    id: "adj-1",
    productId: "prod-1",
    productName: "Paracetamol 500mg Tablet",
    sku: "MED-00101",
    location: "Rak A-01",
    onHandQty: 140,
    countedQty: 140,
    difference: 0,
    uom: "Strip",
  },
  {
    id: "adj-2",
    productId: "prod-2",
    productName: "Amoxicillin 500mg Kapsul",
    sku: "MED-00102",
    location: "Rak B-03",
    onHandQty: 12,
    countedQty: 11,
    difference: -1,
    uom: "Strip",
  },
  {
    id: "adj-3",
    productId: "prod-3",
    productName: "Antasida Doen Tablet Kunyah",
    sku: "MED-00103",
    location: "Rak A-02",
    onHandQty: 85,
    countedQty: 85,
    difference: 0,
    uom: "Strip",
  },
  {
    id: "adj-4",
    productId: "prod-4",
    productName: "Cetirizine 10mg Tablet",
    sku: "MED-00104",
    location: "Rak B-01",
    onHandQty: 4,
    countedQty: 4,
    difference: 0,
    uom: "Strip",
  },
]

export const initialInvoices: Invoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV/2026/10/0001",
    type: "customer_invoice",
    partnerName: "Klinik Pratama Sehat Mandiri",
    invoiceDate: "2026-10-01",
    dueDate: "2026-10-15",
    totalAmount: 1450000,
    paidAmount: 1450000,
    status: "paid",
    paymentMethod: "Transfer Bank BCA",
  },
  {
    id: "inv-2",
    invoiceNumber: "INV/2026/10/0002",
    type: "customer_invoice",
    partnerName: "dr. Hendra Kusuma, Sp.A",
    invoiceDate: "2026-10-01",
    dueDate: "2026-10-10",
    totalAmount: 820000,
    paidAmount: 0,
    status: "posted",
  },
  {
    id: "inv-3",
    invoiceNumber: "BILL/2026/10/0014",
    type: "vendor_bill",
    partnerName: "PT Kimia Farma Trading & Distribution",
    invoiceDate: "2026-10-01",
    dueDate: "2026-10-31",
    totalAmount: 965000,
    paidAmount: 965000,
    status: "paid",
    paymentMethod: "Bank Mandiri",
    threeWayMatched: true,
  },
  {
    id: "inv-4",
    invoiceNumber: "BILL/2026/10/0015",
    type: "vendor_bill",
    partnerName: "PT Kalbe Farma Tbk",
    invoiceDate: "2026-09-25",
    dueDate: "2026-10-25",
    totalAmount: 3250000,
    paidAmount: 1000000,
    status: "partial",
    threeWayMatched: true,
  },
]

export const initialEmployees: Employee[] = [
  {
    id: "emp-1",
    employeeCode: "EMP-001",
    name: "apt. Nurul Aini, S.Farm",
    jobTitle: "Apoteker Pengelola Apotek (APA)",
    department: "Kefarmasian & Medis",
    email: "nurul.aini@operopos.id",
    phone: "0811-2233-4455",
    pin: "1234",
    role: "pharmacist",
    status: "active",
  },
  {
    id: "emp-2",
    employeeCode: "EMP-002",
    name: "Budi Santoso, A.Md.Farm",
    jobTitle: "Tenaga Teknis Kefarmasian (TTK)",
    department: "Kefarmasian & Medis",
    managerId: "emp-1",
    managerName: "apt. Nurul Aini, S.Farm",
    email: "budi.santoso@operopos.id",
    phone: "0812-3456-7890",
    pin: "2345",
    role: "pharmacist",
    status: "active",
  },
  {
    id: "emp-3",
    employeeCode: "EMP-003",
    name: "Dewi Lestari",
    jobTitle: "Kasir Senior & Layanan Pelanggan",
    department: "Operasional Ritel",
    managerId: "emp-1",
    managerName: "apt. Nurul Aini, S.Farm",
    email: "dewi.lestari@operopos.id",
    phone: "0813-7788-9900",
    pin: "3456",
    role: "cashier",
    status: "active",
  },
  {
    id: "emp-4",
    employeeCode: "EMP-004",
    name: "Ahmad Rizky",
    jobTitle: "Petugas Logistik & Gudang",
    department: "Gudang & Pengadaan",
    managerId: "emp-1",
    managerName: "apt. Nurul Aini, S.Farm",
    email: "ahmad.rizky@operopos.id",
    phone: "0856-1122-3344",
    pin: "4567",
    role: "warehouse",
    status: "active",
  },
]

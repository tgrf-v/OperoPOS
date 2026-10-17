export interface StorageLocation {
  id: string
  name: string
  zone: string
  temperature: string
}

export interface PharmacySettings {
  // 1. Profil & Legalitas
  company: {
    name: string
    legalName: string
    licenseNumberSIA: string
    pharmacistSIPA: string
    pharmacistName: string
    address: string
    city: string
    postalCode: string
    phone: string
    email: string
    npwp: string
    logoUrl?: string
    allowExcelImportExport: boolean
  }

  // 2. Kasir & POS
  pos: {
    multiCashier: boolean
    cashRounding: boolean
    cashRoundingUnit: number
    cashRoundingMethod: "up" | "down" | "half_up"
    cashClosingMaxDifference: number
    cashClosingAction: "warning_only" | "block_close"
    restrictPriceModification: boolean
    fastPaymentButtons: boolean
    showProductImages: boolean
    restrictiveAuditTrail: boolean
    cashJournalAccount: string
    bankJournalAccount: string
    prescriptionPricingPolicy: "same" | "ratio"
    prescriptionRatioPercent: number
  }

  // 3. Struk Kasir (Thermal)
  receipt: {
    headerLine: string
    headerText: string
    footerText: string
    paperSize: "58mm" | "80mm"
    showLogo: boolean
    logoUrl?: string
    autoPrintReceipt: boolean
  }

  // 4. Persediaan & Gudang
  inventory: {
    trackBatchLot: boolean
    lotRemovalStrategy: "fefo" | "fifo"
    trackExpiryDate: boolean
    expiryAlertDays: number
    expiryRemovalDays: number
    blockExpiredSales: boolean
    printBatchOnDeliverySlip: boolean
    dateFormat: "DD/MM/YYYY" | "MM/YYYY"
    enableMultiUom: boolean
    storageLocations: StorageLocation[]
  }

  // 5. Pembelian & Perpajakan
  purchasing: {
    threeWayMatching: boolean
    vendorBillControlPolicy: "received_quantities" | "ordered_quantities"
    lockConfirmedPo: boolean
    poApprovalRequired: boolean
    poApprovalLimit: number
    defaultSalesTaxRate: number
    defaultPurchaseTaxRate: number
    taxIncludedInPrice: boolean
    displayAmountInWords: boolean
    batchVendorPayments: boolean
  }

  // 6. Integrasi Email & Struk Digital (Gmail SMTP)
  email: {
    enabled: boolean
    senderEmail: string
    senderName: string
    gmailAppPassword: string
    autoEmailReceipt: boolean
  }
}

export const defaultSettings: PharmacySettings = {
  company: {
    name: "",
    legalName: "",
    licenseNumberSIA: "",
    pharmacistSIPA: "",
    pharmacistName: "",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
    email: "",
    npwp: "",
    allowExcelImportExport: true,
  },
  pos: {
    multiCashier: true,
    cashRounding: true,
    cashRoundingUnit: 500,
    cashRoundingMethod: "half_up",
    cashClosingMaxDifference: 10000,
    cashClosingAction: "warning_only",
    restrictPriceModification: true,
    fastPaymentButtons: true,
    showProductImages: false,
    restrictiveAuditTrail: true,
    cashJournalAccount: "",
    bankJournalAccount: "",
    prescriptionPricingPolicy: "same",
    prescriptionRatioPercent: 0,
  },
  receipt: {
    headerLine: "",
    headerText: "Jl. Pemuda No. 88, Rawamangun, Jakarta Timur\nTelp: 0812-3456-7890\nSIA: 503/442.1/045/DPMPTSP/2024\nSIPA: SIPA/2024/001 (Administrator)",
    footerText: "Obat yang dibeli tidak dapat ditukar/dikembalikan kecuali cacat produksi.\nTerima kasih, semoga lekas sembuh!",
    paperSize: "80mm",
    showLogo: true,
    autoPrintReceipt: false,
  },
  inventory: {
    trackBatchLot: true,
    lotRemovalStrategy: "fefo",
    trackExpiryDate: true,
    expiryAlertDays: 90,
    expiryRemovalDays: 30,
    blockExpiredSales: true,
    printBatchOnDeliverySlip: true,
    dateFormat: "DD/MM/YYYY",
    enableMultiUom: true,
    storageLocations: [],
  },
  purchasing: {
    threeWayMatching: true,
    vendorBillControlPolicy: "received_quantities",
    lockConfirmedPo: true,
    poApprovalRequired: true,
    poApprovalLimit: 5000000,
    defaultSalesTaxRate: 11,
    defaultPurchaseTaxRate: 11,
    taxIncludedInPrice: true,
    displayAmountInWords: true,
    batchVendorPayments: true,
  },
  email: {
    enabled: true,
    senderEmail: "",
    senderName: "OperoPOS Farma",
    gmailAppPassword: "",
    autoEmailReceipt: false,
  },
}

export interface PaymentChannel {
  id: string
  name: string
  code: string
  type: "cash" | "bank_transfer" | "qris" | "aggregator" | "insurance"
  accountNumber?: string
  accountHolder?: string
  isActive: boolean
  isSystemDefault?: boolean
  instructions?: string
}

export const defaultPaymentChannels: PaymentChannel[] = [
  {
    id: "pay-1",
    name: "Uang Tunai (Cash)",
    code: "CASH",
    type: "cash",
    isActive: true,
    isSystemDefault: true,
    instructions: "Uang fisik laci kasir. Dihitung otomatis dalam rekonsiliasi kas pembukaan dan penutupan shift.",
  },
  {
    id: "pay-2",
    name: "QRIS Dinamis & Soundbox",
    code: "QRIS",
    type: "qris",
    accountNumber: "NMID: ID1020039281729",
    accountHolder: "Apotek Sehat Farma",
    isActive: true,
    instructions: "Pelanggan memindai QRIS kasir. Kasir memvalidasi setelah mendengar notifikasi audio soundbox.",
  },
  {
    id: "pay-3",
    name: "Transfer Bank BCA",
    code: "TF-BCA",
    type: "bank_transfer",
    accountNumber: "827-019-2831",
    accountHolder: "Apotek Sehat Farma",
    isActive: true,
    instructions: "Untuk pesanan via WhatsApp atau pembelian partai besar. Cek mutasi m-banking sebelum klik validasi.",
  },
  {
    id: "pay-4",
    name: "Halodoc Telemedisin",
    code: "HALODOC",
    type: "aggregator",
    accountNumber: "ID Partner: HDC-JKT-882",
    accountHolder: "Integrasi Resep Halodoc",
    isActive: true,
    instructions: "Penebusan resep online Halodoc. Kasir menginput nomor orderan Halodoc di kolom referensi pesanan.",
  },
  {
    id: "pay-5",
    name: "Good Doctor / GrabHealth",
    code: "GOODDOCTOR",
    type: "aggregator",
    accountNumber: "ID Partner: GD-ID-4410",
    accountHolder: "GrabHealth Telemedicine",
    isActive: true,
    instructions: "Orderan masuk dari aplikasi GrabHealth. Verifikasi identitas kurir GrabExpress yang menjemput paket obat.",
  },
  {
    id: "pay-6",
    name: "GoApotik Marketplace",
    code: "GOAPOTIK",
    type: "aggregator",
    accountNumber: "ID Toko: GAPO-0912",
    accountHolder: "Official Store Apotek",
    isActive: true,
    instructions: "Penebusan pesanan obat online melalui platform GoApotik. Masukkan nomor faktur GoApotik pada nota.",
  },
  {
    id: "pay-7",
    name: "Asuransi AdMedika (TPA)",
    code: "ADMEDIKA",
    type: "insurance",
    accountNumber: "Provider: ADM-RX-08122",
    accountHolder: "Klaim Asuransi Korporat",
    isActive: true,
    instructions: "Gesek atau input kartu peserta AdMedika di portal EDC provider sebelum menyelesaikan transaksi kasir.",
  },
]

const STORAGE_KEY = "operopos_pharmacy_settings_v2"
const CHANNELS_STORAGE_KEY = "operopos_payment_channels"

type Listener = (settings: PharmacySettings) => void
const listeners = new Set<Listener>()

type ChannelsListener = (channels: PaymentChannel[]) => void
const channelsListeners = new Set<ChannelsListener>()

let cachedSettings: PharmacySettings = defaultSettings
let cachedChannels: PaymentChannel[] = defaultPaymentChannels
let isSettingsLoaded = false
let isChannelsLoaded = false

export const settingsService = {
  getSettings(): PharmacySettings {
    if (isSettingsLoaded) return cachedSettings
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        cachedSettings = {
          ...defaultSettings,
          ...parsed,
          company: { ...defaultSettings.company, ...(parsed.company || {}) },
          pos: {
            ...defaultSettings.pos,
            ...(parsed.pos || {}),
            cashClosingAction:
              parsed.pos?.cashClosingAction === "manager_pin"
                ? "warning_only"
                : parsed.pos?.cashClosingAction || defaultSettings.pos.cashClosingAction,
          },
          receipt: {
            ...defaultSettings.receipt,
            ...(parsed.receipt || {}),
            headerLine:
              parsed.receipt?.headerLine === "APOTEK OPERO SEHAT"
                ? ""
                : parsed.receipt?.headerLine || "",
          },
          email: { ...defaultSettings.email, ...(parsed.email || {}) },
          inventory: { ...defaultSettings.inventory, ...(parsed.inventory || {}) },
          purchasing: { ...defaultSettings.purchasing, ...(parsed.purchasing || {}) },
        }
      }
    } catch (e) {
      console.warn("Gagal membaca pengaturan dari localStorage:", e)
    }
    isSettingsLoaded = true
    return cachedSettings
  },

  saveSettings(newSettings: PharmacySettings): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings))
      cachedSettings = newSettings
      isSettingsLoaded = true
      listeners.forEach((listener) => listener(newSettings))
      return true
    } catch (e) {
      console.error("Gagal menyimpan pengaturan ke localStorage:", e)
      return false
    }
  },

  subscribe(listener: Listener): () => void {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },

  getPaymentChannels(): PaymentChannel[] {
    if (isChannelsLoaded) return cachedChannels
    try {
      const saved = localStorage.getItem(CHANNELS_STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          cachedChannels = parsed
        }
      }
    } catch (e) {
      console.warn("Gagal membaca metode pembayaran dari localStorage:", e)
    }
    isChannelsLoaded = true
    return cachedChannels
  },

  savePaymentChannels(channels: PaymentChannel[]): boolean {
    try {
      localStorage.setItem(CHANNELS_STORAGE_KEY, JSON.stringify(channels))
      cachedChannels = channels
      isChannelsLoaded = true
      channelsListeners.forEach((listener) => listener(channels))
      return true
    } catch (e) {
      console.error("Gagal menyimpan metode pembayaran ke localStorage:", e)
      return false
    }
  },

  subscribePaymentChannels(listener: ChannelsListener): () => void {
    channelsListeners.add(listener)
    return () => {
      channelsListeners.delete(listener)
    }
  },
}

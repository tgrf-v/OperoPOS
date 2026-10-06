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
    requireManagerPinForVoid: boolean
    cashRounding: boolean
    cashRoundingUnit: number
    cashRoundingMethod: "up" | "down" | "half_up"
    cashClosingMaxDifference: number
    cashClosingAction: "manager_pin" | "warning_only" | "block_close"
    restrictPriceModification: boolean
    fastPaymentButtons: boolean
    showProductImages: boolean
    restrictiveAuditTrail: boolean
    cashJournalAccount: string
    bankJournalAccount: string
  }

  // 3. Struk Kasir (Thermal)
  receipt: {
    headerLine: string
    headerText: string
    footerText: string
    paperSize: "58mm" | "80mm"
    showLogo: boolean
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
}

export const defaultSettings: PharmacySettings = {
  company: {
    name: "Apotek Opero Sehat",
    legalName: "PT Opero Medika Nusantara",
    licenseNumberSIA: "SIA.503/442.1/045/DPMPTSP/2024",
    pharmacistSIPA: "SIPA.19940812/STRA-ITB/2021/2144",
    pharmacistName: "apt. Nurul Aini, S.Farm",
    address: "Jl. Pemuda No. 88, RT 02 / RW 05, Rawamangun",
    city: "Jakarta Timur",
    postalCode: "13220",
    phone: "0812-3456-7890",
    email: "operopos.apotek@gmail.com",
    npwp: "84.219.458.2-005.000",
    allowExcelImportExport: true,
  },
  pos: {
    multiCashier: true,
    requireManagerPinForVoid: true,
    cashRounding: true,
    cashRoundingUnit: 500,
    cashRoundingMethod: "half_up",
    cashClosingMaxDifference: 10000,
    cashClosingAction: "manager_pin",
    restrictPriceModification: true,
    fastPaymentButtons: true,
    showProductImages: false,
    restrictiveAuditTrail: true,
    cashJournalAccount: "Kas Laci Utama (IDR)",
    bankJournalAccount: "Bank BCA Operasional (EDC)",
  },
  receipt: {
    headerLine: "APOTEK OPERO SEHAT",
    headerText: "Jl. Pemuda No. 88, Rawamangun, Jakarta Timur\nTelp: 0812-3456-7890\nSIA: 503/442.1/045/DPMPTSP/2024\nSIPA: apt. Nurul Aini (2021/2144)",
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
    storageLocations: [
      { id: "loc-1", name: "Etalase Depan", zone: "OTC & Vitamin Bebas", temperature: "Suhu Ruang (<25°C)" },
      { id: "loc-2", name: "Rak Obat Keras A-Z", zone: "Resep Farmasi", temperature: "Suhu Ruang (<25°C)" },
      { id: "loc-3", name: "Kulkas Chiller Medis", zone: "Vaksin & Insulin", temperature: "Dingin (2°C - 8°C)" },
      { id: "loc-4", name: "Lemari Narkotika & Psikotropika", zone: "Kunci Ganda Khusus", temperature: "Suhu Ruang Terkendali" },
    ],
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
}

const STORAGE_KEY = "operopos_pharmacy_settings_v1"

type Listener = (settings: PharmacySettings) => void
const listeners = new Set<Listener>()

export const settingsService = {
  getSettings(): PharmacySettings {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        return {
          ...defaultSettings,
          ...parsed,
          company: { ...defaultSettings.company, ...(parsed.company || {}) },
          pos: { ...defaultSettings.pos, ...(parsed.pos || {}) },
          receipt: { ...defaultSettings.receipt, ...(parsed.receipt || {}) },
          inventory: { ...defaultSettings.inventory, ...(parsed.inventory || {}) },
          purchasing: { ...defaultSettings.purchasing, ...(parsed.purchasing || {}) },
        }
      }
    } catch (e) {
      console.warn("Gagal membaca pengaturan dari localStorage:", e)
    }
    return defaultSettings
  },

  saveSettings(newSettings: PharmacySettings): boolean {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newSettings))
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
}

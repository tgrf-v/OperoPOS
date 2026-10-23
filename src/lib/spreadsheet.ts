/**
 * Utilitas Ekspor & Impor Spreadsheet (Excel .xlsx & CSV) untuk OperoPOS.
 * - Mendukung format Microsoft Excel (.xlsx / .xls) modern via SheetJS (xlsx)
 *   serta format standar RFC 4180 CSV dengan UTF-8 Byte Order Mark (\uFEFF).
 * - Mendukung pembacaan berkas ekspor bawaan Odoo 16/17/20 secara langsung.
 */

import * as XLSX from "xlsx"

export interface SpreadsheetColumn<T = any> {
  key: keyof T | string
  label: string
  format?: (value: any, row: T) => string | number
}

export interface TemplateColumn {
  key: string
  label: string
  sample?: string | number
  required?: boolean
  description?: string
}

/**
 * Pemetaan sinonim kolom standar untuk kompatibilitas impor berkas dari Odoo / Excel eksternal.
 */
export const STANDARD_HEADER_ALIASES: Record<string, string[]> = {
  // Master Produk
  "Nama Produk Farmasi": [
    "nama produk farmasi",
    "nama produk",
    "nama obat",
    "nama",
    "name",
    "display_name",
    "product",
    "product_name",
    "product name",
    "nama barang",
  ],
  "Kode SKU": [
    "kode sku",
    "sku",
    "internal reference",
    "default_code",
    "referensi internal",
    "kode",
    "kode barang",
    "code",
    "item code",
  ],
  "Barcode": [
    "barcode",
    "kode barcode",
    "ean13",
    "upc",
    "kode batang",
  ],
  "Kategori": [
    "kategori",
    "category",
    "product category",
    "kategori produk",
    "categ_id",
  ],
  "Satuan UoM": [
    "satuan uom",
    "satuan",
    "uom",
    "unit of measure",
    "satuan ukuran",
    "uom_id",
    "unit",
  ],
  "Modal (Harga Beli)": [
    "modal (harga beli)",
    "modal",
    "harga modal",
    "harga beli",
    "cost",
    "standard_price",
    "biaya",
    "buyprice",
    "purchase price",
  ],
  "Harga Jual Non-Resep": [
    "harga jual non-resep",
    "harga jual",
    "sales price",
    "list_price",
    "harga jual umum",
    "sellprice",
    "price",
    "harga",
  ],
  "Harga Resep": [
    "harga resep",
    "prescription price",
    "prescriptionprice",
    "harga jual resep",
  ],
  "Stok Fisik": [
    "stok fisik",
    "stok",
    "stock",
    "quantity on hand",
    "qty_available",
    "kuantitas di tangan",
    "jumlah di tangan",
    "kuantitas",
    "counted quantity",
    "stok saat ini",
  ],

  // Master Kontak / Rekanan
  "Nama Rekanan": [
    "nama rekanan",
    "nama",
    "name",
    "partner name",
    "nama distributor",
    "nama vendor",
    "nama pelanggan",
    "display_name",
  ],
  "No. Telepon / WhatsApp": [
    "no. telepon / whatsapp",
    "telepon",
    "phone",
    "mobile",
    "no telepon",
    "no hp",
    "whatsapp",
    "wa",
    "contact phone",
  ],
  "Peran Rekanan": [
    "peran rekanan",
    "peran",
    "role",
    "type",
    "tipe",
    "is a vendor",
    "is a customer",
    "pemasok",
    "pelanggan",
  ],
  "Email": [
    "email",
    "e-mail",
    "surel",
    "work email",
  ],
  "Alamat Lengkap": [
    "alamat lengkap",
    "alamat",
    "street",
    "street2",
    "address",
  ],

  // Master Karyawan
  "Nama Lengkap": [
    "nama lengkap",
    "nama",
    "name",
    "nama karyawan",
    "karyawan",
    "pegawai",
    "nama pegawai",
    "employee_name",
    "employee",
    "staf",
    "staff",
    "nama staf",
    "full name",
    "fullname",
    "display_name",
    "petugas",
    "kasir",
  ],
  "Nama Karyawan": [
    "nama karyawan",
    "nama lengkap",
    "nama",
    "name",
    "karyawan",
    "pegawai",
    "employee_name",
    "employee",
    "staf",
    "staff",
    "full name",
  ],
  "Jabatan": [
    "jabatan",
    "job position",
    "position",
    "posisi",
    "job_id",
  ],
  "Departemen": [
    "departemen",
    "department",
    "department_id",
  ],

  // Persediaan & Gudang
  "Stok On-Hand": [
    "stok on-hand",
    "stok on hand",
    "stok fisik",
    "stok",
    "stock",
    "quantity on hand",
    "qty_available",
    "kuantitas di tangan",
    "jumlah di tangan",
    "quantity",
    "stok saat ini",
  ],
  "Hasil Hitung Fisik": [
    "hasil hitung fisik",
    "hitung fisik",
    "counted quantity",
    "counted_qty",
    "jumlah fisik",
    "counted",
    "stok opname",
    "fisik",
  ],

  // Pembelian (PO)
  "Nomor PO": [
    "nomor po",
    "no po",
    "po number",
    "order reference",
    "name",
    "referensi pesanan",
    "nomor pesanan",
    "order_id",
  ],
  "Pemasok (PBF)": [
    "pemasok (pbf)",
    "pemasok",
    "vendor",
    "partner",
    "partner_id",
    "nama vendor",
    "supplier",
    "distributor",
  ],
  "Total Nilai PO": [
    "total nilai po",
    "total",
    "amount_total",
    "total po",
    "nilai po",
    "grand total",
    "nilai total",
  ],

  // Penagihan & Faktur
  "Nomor Dokumen": [
    "nomor dokumen",
    "no faktur",
    "number",
    "name",
    "invoice number",
    "bill number",
    "nomor tagihan",
    "reference",
  ],
  "Rekanan / Mitra": [
    "rekanan / mitra",
    "rekanan",
    "mitra",
    "partner",
    "partner_id",
    "pelanggan",
    "pemasok",
    "vendor",
    "customer",
    "nama rekanan",
  ],
  "Nilai Total": [
    "nilai total",
    "total",
    "amount_total",
    "total tagihan",
    "grand total",
    "nilai faktur",
  ],

  // POS Orders
  "Referensi Order": [
    "referensi order",
    "order reference",
    "pos reference",
    "pos_reference",
    "receipt number",
    "name",
    "referensi",
    "nomor struk",
  ],
  "Total Belanja": [
    "total belanja",
    "total",
    "amount_total",
    "total bayar",
    "grand total",
  ],

  // POS Sessions
  "Referensi Sesi": [
    "referensi sesi",
    "sesi",
    "session",
    "session reference",
    "name",
    "session number",
    "nomor sesi",
  ],
  "Kasir Penanggung Jawab": [
    "kasir penanggung jawab",
    "kasir",
    "penanggung jawab",
    "cashier",
    "user_id",
    "responsible",
    "responsible_name",
  ],

  // POS Payments
  "Nomor Order": [
    "nomor order",
    "order number",
    "order",
    "referensi order",
    "pos_reference",
    "order_id",
  ],
  "Metode Kasir": [
    "metode kasir",
    "metode",
    "metode bayar",
    "payment method",
    "payment_method_id",
    "channel",
  ],
}

/**
 * Mencari nilai dalam satu baris data berdasarkan kumpulan nama alias kolom yang mungkin ada.
 */
export function getRowValue(row: Record<string, string>, ...candidateKeys: string[]): string {
  for (const key of candidateKeys) {
    if (row[key] !== undefined && row[key] !== "") {
      return String(row[key]).trim()
    }
    // Cek kecocokan case-insensitive
    const lowerKey = key.toLowerCase().trim()
    for (const [rowKey, val] of Object.entries(row)) {
      if (rowKey.toLowerCase().trim() === lowerKey && val !== undefined && val !== "") {
        return String(val).trim()
      }
    }
    // Cek seluruh alias resmi jika key terdaftar dalam STANDARD_HEADER_ALIASES
    const aliases = STANDARD_HEADER_ALIASES[key] || []
    for (const alias of aliases) {
      const aliasLower = alias.toLowerCase().trim()
      for (const [rowKey, val] of Object.entries(row)) {
        if (rowKey.toLowerCase().trim() === aliasLower && val !== undefined && val !== "") {
          return String(val).trim()
        }
      }
    }
  }
  return ""
}

/**
 * Mengonversi nilai nominal/angka dari spreadsheet menjadi number murni yang aman.
 * Menangani angka murni, format ribuan koma/titik (1,600.00 / 1.600,00), dan simbol mata uang (Rp, $).
 */
export function parseNumber(raw: any, fallback: number = 0): number {
  if (raw === null || raw === undefined) return fallback
  if (typeof raw === "number") return isNaN(raw) ? fallback : raw

  const str = String(raw).trim()
  if (!str) return fallback

  const cleaned = str.replace(/[^0-9.,-]/g, "").trim()
  if (!cleaned || cleaned === "-") return fallback

  // Pola US: ribuan menggunakan koma, desimal menggunakan titik (misal: 1,600.00 atau 2,559.05)
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(cleaned)) {
    const num = Number(cleaned.replace(/,/g, ""))
    return isNaN(num) ? fallback : num
  }

  // Pola ID/EU: ribuan menggunakan titik, desimal menggunakan koma (misal: 1.600,00 atau 10.000)
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) {
    const normalized = cleaned.replace(/\./g, "").replace(",", ".")
    const num = Number(normalized)
    return isNaN(num) ? fallback : num
  }

  // Pecahan dengan koma desimal tunggal (misal: "531,25")
  if (/^-?\d+,\d+$/.test(cleaned)) {
    const num = Number(cleaned.replace(",", "."))
    return isNaN(num) ? fallback : num
  }

  // Format umum / desimal titik standar (misal: "531.25")
  const standard = cleaned.replace(/,/g, "")
  const num = Number(standard)
  return isNaN(num) ? fallback : num
}

/**
 * Memeriksa apakah suatu kolom wajib dipenuhi oleh berkas impor (mendukung sinonim/alias Odoo).
 */
export function matchRequiredHeader(requiredHeader: string, actualHeaders: string[]): boolean {
  const reqLower = requiredHeader.toLowerCase().trim()
  const actualLowers = actualHeaders.map((h) => h.toLowerCase().trim())

  // 1. Cocok langsung
  if (actualLowers.includes(reqLower)) return true

  // 2. Cocok melalui alias
  const aliases = STANDARD_HEADER_ALIASES[requiredHeader] || []
  for (const alias of aliases) {
    if (actualLowers.includes(alias.toLowerCase().trim())) {
      return true
    }
  }

  return false
}

/**
 * Mengonversi data ke berkas Microsoft Excel (.xlsx) dan memicu unduhan di browser.
 */
export function exportToXlsx<T extends Record<string, any>>(
  filename: string,
  columns: SpreadsheetColumn<T>[],
  data: T[],
  sheetName: string = "Data"
): void {
  const headers = columns.map((col) => col.label)
  const rows = data.map((row) =>
    columns.map((col) => {
      if (col.format) {
        return col.format(row[col.key as keyof T], row)
      }
      const val = row[col.key as keyof T]
      return val === null || val === undefined ? "" : val
    })
  )

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows])

  // Hitung lebar kolom otomatis agar rapi
  const colWidths = headers.map((header, idx) => {
    let maxLen = header.length
    rows.forEach((r) => {
      const cellVal = String(r[idx] ?? "")
      if (cellVal.length > maxLen) {
        maxLen = cellVal.length
      }
    })
    return { wch: Math.min(Math.max(maxLen + 3, 10), 45) }
  })
  worksheet["!cols"] = colWidths

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName || "Data")

  const safeFilename = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`
  XLSX.writeFile(workbook, safeFilename)
}

/**
 * Mengonversi data ke berkas CSV berstandar Excel dan memicu unduhan di browser.
 */
export function exportToCsv<T extends Record<string, any>>(
  filename: string,
  columns: SpreadsheetColumn<T>[],
  data: T[]
): void {
  const sanitizeCell = (val: any): string => {
    if (val === null || val === undefined) return ""
    let str = String(val)
    if (/^[=+@-]$/.test(str.charAt(0))) {
      str = `'${str}`
    }
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r") || str.includes(";")) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const headerLine = columns.map((col) => sanitizeCell(col.label)).join(",")

  const rowLines = data.map((row) => {
    return columns
      .map((col) => {
        let val: any
        if (col.format) {
          val = col.format(row[col.key as keyof T], row)
        } else {
          val = row[col.key as keyof T]
        }
        return sanitizeCell(val)
      })
      .join(",")
  })

  const csvContent = "\uFEFF" + [headerLine, ...rowLines].join("\r\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  const safeFilename = filename.endsWith(".csv") ? filename : `${filename}.csv`

  link.setAttribute("href", url)
  link.setAttribute("download", safeFilename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Mengunduh berkas template Excel (.xlsx) untuk panduan impor data.
 */
export function downloadTemplateXlsx(
  filename: string,
  columns: TemplateColumn[],
  samplesOrSheetName?: Record<string, string | number>[] | string,
  sheetName?: string
): void {
  let samples: Record<string, string | number>[] | undefined
  let finalSheetName = "Template"

  if (typeof samplesOrSheetName === "string") {
    finalSheetName = samplesOrSheetName
  } else if (Array.isArray(samplesOrSheetName)) {
    samples = samplesOrSheetName
    if (sheetName) finalSheetName = sheetName
  }

  const headers = columns.map((col) => col.label)
  const rows: any[][] = []

  if (samples && samples.length > 0) {
    samples.forEach((sample) => {
      const line = columns.map((col) => sample[col.key] ?? col.sample ?? "")
      rows.push(line)
    })
  } else {
    const line = columns.map((col) => col.sample ?? "")
    rows.push(line)
  }

  const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
  worksheet["!cols"] = headers.map((h) => ({ wch: Math.max(h.length + 4, 12) }))

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, finalSheetName)

  const safeFilename = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`
  XLSX.writeFile(workbook, safeFilename)
}

/**
 * Mengunduh berkas template kosong / contoh CSV untuk panduan impor data pengguna.
 */
export function downloadTemplate(
  filename: string,
  columns: TemplateColumn[],
  samples?: Record<string, string | number>[]
): void {
  const sanitizeCell = (val: any): string => {
    if (val === null || val === undefined) return ""
    let str = String(val)
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r") || str.includes(";")) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const headerLine = columns.map((col) => sanitizeCell(col.label)).join(",")

  const rows: string[] = []
  if (samples && samples.length > 0) {
    samples.forEach((sample) => {
      const line = columns
        .map((col) => sanitizeCell(sample[col.key] ?? col.sample ?? ""))
        .join(",")
      rows.push(line)
    })
  } else {
    const line = columns.map((col) => sanitizeCell(col.sample ?? "")).join(",")
    rows.push(line)
  }

  const csvContent = "\uFEFF" + [headerLine, ...rows].join("\r\n")
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  const safeFilename = filename.endsWith(".csv") ? filename : `${filename}.csv`

  link.setAttribute("href", url)
  link.setAttribute("download", safeFilename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Parser CSV tangguh (RFC 4180 State Machine).
 */
export function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const cleanText = text.replace(/^\uFEFF/, "").trim()
  if (!cleanText) return { headers: [], rows: [] }

  const firstLine = cleanText.split(/\r\n|\n|\r/)[0] || ""
  const commaCount = (firstLine.match(/,/g) || []).length
  const semiCount = (firstLine.match(/;/g) || []).length
  const delimiter = semiCount > commaCount ? ";" : ","

  const rows: string[][] = []
  let currentRow: string[] = []
  let currentField = ""
  let insideQuotes = false

  for (let i = 0; i < cleanText.length; i++) {
    const char = cleanText[i]
    const nextChar = cleanText[i + 1]

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentField += '"'
        i++
      } else {
        insideQuotes = !insideQuotes
      }
    } else if (char === delimiter && !insideQuotes) {
      currentRow.push(currentField.trim())
      currentField = ""
    } else if ((char === "\r" || char === "\n") && !insideQuotes) {
      if (char === "\r" && nextChar === "\n") {
        i++
      }
      currentRow.push(currentField.trim())
      currentField = ""
      if (currentRow.some((f) => f.length > 0)) {
        rows.push(currentRow)
      }
      currentRow = []
    } else {
      currentField += char
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim())
    if (currentRow.some((f) => f.length > 0)) {
      rows.push(currentRow)
    }
  }

  if (rows.length === 0) return { headers: [], rows: [] }

  const headers = rows[0].map((h) => h.trim())
  const dataRows: Record<string, string>[] = []

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r]
    const rowObj: Record<string, string> = {}
    headers.forEach((header, idx) => {
      rowObj[header] = row[idx] ?? ""
    })
    dataRows.push(rowObj)
  }

  return { headers, rows: dataRows }
}

/**
 * Parser Universal untuk Spreadsheet:
 * Otomatis mendeteksi berkas Excel (.xlsx / .xls) maupun CSV, mengekstrak data
 * ke bentuk terstruktur array of objects Record<string, string>[].
 */
export async function parseSpreadsheet(
  file: File
): Promise<{ headers: string[]; rows: Record<string, string>[] }> {
  const fileName = file.name.toLowerCase()
  const isExcel = fileName.endsWith(".xlsx") || fileName.endsWith(".xls")

  if (isExcel) {
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: "array" })

    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
      return { headers: [], rows: [] }
    }

    const firstSheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[firstSheetName]

    // raw: false agar angka & tanggal diformat sebagai teks yang mudah diproses
    const rawData = XLSX.utils.sheet_to_json<any[]>(worksheet, {
      header: 1,
      raw: false,
      defval: "",
    })

    if (!rawData || rawData.length === 0) {
      return { headers: [], rows: [] }
    }

    // Ambil baris pertama sebagai header
    const headers = (rawData[0] || []).map((h: any) => String(h ?? "").trim()).filter(Boolean)
    if (headers.length === 0) {
      return { headers: [], rows: [] }
    }

    const rows: Record<string, string>[] = []
    for (let r = 1; r < rawData.length; r++) {
      const row = rawData[r]
      if (!row || row.length === 0 || !row.some((val) => String(val ?? "").trim() !== "")) {
        continue
      }

      const rowObj: Record<string, string> = {}
      headers.forEach((header, idx) => {
        rowObj[header] = row[idx] !== undefined && row[idx] !== null ? String(row[idx]).trim() : ""
      })
      rows.push(rowObj)
    }

    return { headers, rows }
  }

  // Jika bukan Excel, baca sebagai teks CSV
  const text = await file.text()
  return parseCsv(text)
}

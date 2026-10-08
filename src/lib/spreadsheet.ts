/**
 * Utilitas Ekspor & Impor Spreadsheet (CSV & Excel-Compatible) untuk OperoPOS.
 * - Menggunakan standar RFC 4180 dengan UTF-8 Byte Order Mark (BOM) \uFEFF
 *   agar berkas langsung terbaca rapi saat dibuka di Microsoft Excel (Windows/Mac),
 *   Google Sheets, dan LibreOffice tanpa masalah enkripsi karakter atau pemisah kolom.
 * - Berjalan murni di browser (0 dependensi pihak ketiga, 0KB overhead bundle).
 */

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
    // Hindari formula injection di Excel
    if (/^[=+@-]$/.test(str.charAt(0))) {
      str = `'${str}`
    }
    // Jika mengandung koma, kutip dua, atau baris baru, bungkus dengan tanda kutip dua dan escape tanda kutip
    if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r") || str.includes(";")) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  // Baris Header
  const headerLine = columns.map((col) => sanitizeCell(col.label)).join(",")

  // Baris Data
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

  // Sertakan UTF-8 BOM (\uFEFF) agar Microsoft Excel Windows otomatis membuka dengan encoding UTF-8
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
 * Mengunduh berkas template kosong / contoh untuk panduan impor data pengguna.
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
    // Baris contoh default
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
 * Mendukung teks dengan kutip, koma di dalam teks, pemisah koma (,) maupun titik-koma (;).
 */
export function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  // Bersihkan BOM jika ada
  const cleanText = text.replace(/^\uFEFF/, "").trim()
  if (!cleanText) return { headers: [], rows: [] }

  // Deteksi pemisah baris pertama: koma atau titik-koma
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
        // Escaped quote ("")
        currentField += '"'
        i++
      } else {
        // Toggle quote state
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

  const headers = rows[0]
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

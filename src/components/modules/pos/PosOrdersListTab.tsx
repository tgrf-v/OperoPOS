import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Receipt, ArrowUpDown, Download, Upload, MoreVertical } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { DataTable, StatusBadge, ActionModal, ImportModal } from "@/components/common"
import { PosThermalReceipt } from "./PosThermalReceipt"
import { useSettings } from "@/hooks/useSettings"
import { posService } from "@/services/posService"
import { exportToCsv, downloadTemplate } from "@/lib/spreadsheet"

export interface OrderRowData {
  id: string
  orderNumber: string
  receiptNumber: string
  sessionId: string
  createdAt: string
  cashierName: string
  customerName: string
  pricingMode: "non_resep" | "resep"
  paymentMethod: string
  totalAmount: number
  status: "paid" | "draft" | "cancelled"
  itemsCount: number
  rawItems?: any[]
}

// 52 data transaksi riwayat nota order kasir yang realistis
export const GENERATED_ORDERS_DATA: OrderRowData[] = [
  {
    id: "ord-1",
    orderNumber: "POS-1052",
    receiptNumber: "POS/20261007-1052",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 17:45",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Bpk. Hendra Gunawan",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 145000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-2",
    orderNumber: "POS-1051",
    receiptNumber: "POS/20261007-1051",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 17:30",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 85000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-3",
    orderNumber: "POS-1050",
    receiptNumber: "POS/20261007-1050",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 17:15",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Halodoc - dr. Rina (HD-9821)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 220000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-4",
    orderNumber: "POS-1049",
    receiptNumber: "POS/20261007-1049",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 16:55",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Ibu Ratna Susanti",
    pricingMode: "resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 450000,
    status: "paid",
    itemsCount: 5,
  },
  {
    id: "ord-5",
    orderNumber: "POS-1048",
    receiptNumber: "POS/20261007-1048",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 16:40",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Bu Doctor - dr. Kevin (BD-442)",
    pricingMode: "non_resep",
    paymentMethod: "Bu Doctor Telemedicine",
    totalAmount: 180000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-6",
    orderNumber: "POS-1047",
    receiptNumber: "POS/20261007-1047",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 16:20",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Bu Apotek - Cust #812",
    pricingMode: "non_resep",
    paymentMethod: "Bu Apotek Order",
    totalAmount: 95000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-7",
    orderNumber: "POS-1046",
    receiptNumber: "POS/20261007-1046",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 16:05",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Ahmad Fauzi",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 64000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-8",
    orderNumber: "POS-1045",
    receiptNumber: "POS/20261007-1045",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 15:50",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "dr. Wahyu Pratama",
    pricingMode: "resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 310000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-9",
    orderNumber: "POS-1044",
    receiptNumber: "POS/20261007-1044",
    sessionId: "POS/2026/10/00376",
    createdAt: "07/10/2026 15:40",
    cashierName: "Siti Rahma (Kasir Shift 2)",
    customerName: "Nurul Hidayati",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 78000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-10",
    orderNumber: "POS-1043",
    receiptNumber: "POS/20261007-1043",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 15:20",
    cashierName: "Apoteker Budi S.",
    customerName: "Klinik Pratama Sehat",
    pricingMode: "non_resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 1250000,
    status: "paid",
    itemsCount: 12,
  },
  {
    id: "ord-11",
    orderNumber: "POS-1042",
    receiptNumber: "POS/20261007-1042",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 15:05",
    cashierName: "Apoteker Budi S.",
    customerName: "Dedi Irawan",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 42000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-12",
    orderNumber: "POS-1041",
    receiptNumber: "POS/20261007-1041",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 14:48",
    cashierName: "Apoteker Budi S.",
    customerName: "Halodoc - dr. Anton (HD-9801)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 185000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-13",
    orderNumber: "POS-1040",
    receiptNumber: "POS/20261007-1040",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 14:30",
    cashierName: "Apoteker Budi S.",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 55000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-14",
    orderNumber: "POS-1039",
    receiptNumber: "POS/20261007-1039",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 14:10",
    cashierName: "Apoteker Budi S.",
    customerName: "Ibu Maya Anggraini",
    pricingMode: "resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 260000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-15",
    orderNumber: "POS-1038",
    receiptNumber: "POS/20261007-1038",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 13:50",
    cashierName: "Apoteker Budi S.",
    customerName: "Bu Doctor - dr. Linda (BD-398)",
    pricingMode: "non_resep",
    paymentMethod: "Bu Doctor Telemedicine",
    totalAmount: 135000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-16",
    orderNumber: "POS-1037",
    receiptNumber: "POS/20261007-1037",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 13:30",
    cashierName: "Apoteker Budi S.",
    customerName: "Rudi Hartono",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 28000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-17",
    orderNumber: "POS-1036",
    receiptNumber: "POS/20261007-1036",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 13:15",
    cashierName: "Apoteker Budi S.",
    customerName: "Siti Maryam",
    pricingMode: "resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 345000,
    status: "paid",
    itemsCount: 5,
  },
  {
    id: "ord-18",
    orderNumber: "POS-1035",
    receiptNumber: "POS/20261007-1035",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 12:55",
    cashierName: "Apoteker Budi S.",
    customerName: "Bu Apotek - Cust #772",
    pricingMode: "non_resep",
    paymentMethod: "Bu Apotek Order",
    totalAmount: 110000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-19",
    orderNumber: "POS-1034",
    receiptNumber: "POS/20261007-1034",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 12:40",
    cashierName: "Apoteker Budi S.",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 90000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-20",
    orderNumber: "POS-1033",
    receiptNumber: "POS/20261007-1033",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 12:20",
    cashierName: "Apoteker Budi S.",
    customerName: "Halodoc - dr. Bima (HD-9774)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 275000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-21",
    orderNumber: "POS-1032",
    receiptNumber: "POS/20261007-1032",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 11:58",
    cashierName: "Apoteker Budi S.",
    customerName: "Bambang Pamungkas",
    pricingMode: "non_resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 520000,
    status: "paid",
    itemsCount: 6,
  },
  {
    id: "ord-22",
    orderNumber: "POS-1031",
    receiptNumber: "POS/20261007-1031",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 11:42",
    cashierName: "Apoteker Budi S.",
    customerName: "dr. Farhan Malik",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 88000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-23",
    orderNumber: "POS-1030",
    receiptNumber: "POS/20261007-1030",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 11:20",
    cashierName: "Apoteker Budi S.",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 35000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-24",
    orderNumber: "POS-1029",
    receiptNumber: "POS/20261007-1029",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 10:55",
    cashierName: "Apoteker Budi S.",
    customerName: "Bu Doctor - dr. Sari (BD-361)",
    pricingMode: "resep",
    paymentMethod: "Bu Doctor Telemedicine",
    totalAmount: 195000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-25",
    orderNumber: "POS-1028",
    receiptNumber: "POS/20261007-1028",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 10:35",
    cashierName: "Apoteker Budi S.",
    customerName: "Ibu Kartika Sari",
    pricingMode: "resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 410000,
    status: "paid",
    itemsCount: 5,
  },
  {
    id: "ord-26",
    orderNumber: "POS-1027",
    receiptNumber: "POS/20261007-1027",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 10:15",
    cashierName: "Apoteker Budi S.",
    customerName: "Taufik Hidayat",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 48000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-27",
    orderNumber: "POS-1026",
    receiptNumber: "POS/20261007-1026",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 09:50",
    cashierName: "Apoteker Budi S.",
    customerName: "Halodoc - dr. Wisnu (HD-9730)",
    pricingMode: "non_resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 160000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-28",
    orderNumber: "POS-1025",
    receiptNumber: "POS/20261007-1025",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 09:30",
    cashierName: "Apoteker Budi S.",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 62000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-29",
    orderNumber: "POS-1024",
    receiptNumber: "POS/20261007-1024",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 09:10",
    cashierName: "Apoteker Budi S.",
    customerName: "Endang Sulastri",
    pricingMode: "resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 325000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-30",
    orderNumber: "POS-1023",
    receiptNumber: "POS/20261007-1023",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 08:45",
    cashierName: "Apoteker Budi S.",
    customerName: "Bu Apotek - Cust #710",
    pricingMode: "non_resep",
    paymentMethod: "Bu Apotek Order",
    totalAmount: 85000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-31",
    orderNumber: "POS-1022",
    receiptNumber: "POS/20261007-1022",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 08:30",
    cashierName: "Apoteker Budi S.",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 40000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-32",
    orderNumber: "POS-1021",
    receiptNumber: "POS/20261007-1021",
    sessionId: "POS/2026/10/00375",
    createdAt: "07/10/2026 08:15",
    cashierName: "Apoteker Budi S.",
    customerName: "Bpk. Kusuma Wardana",
    pricingMode: "non_resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 380000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-33",
    orderNumber: "POS-1020",
    receiptNumber: "POS/20261006-1020",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 20:45",
    cashierName: "apt. Dewi Sartika",
    customerName: "Rian Pratama",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 95000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-34",
    orderNumber: "POS-1019",
    receiptNumber: "POS/20261006-1019",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 20:25",
    cashierName: "apt. Dewi Sartika",
    customerName: "Ibu Dian Permata",
    pricingMode: "resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 640000,
    status: "paid",
    itemsCount: 7,
  },
  {
    id: "ord-35",
    orderNumber: "POS-1018",
    receiptNumber: "POS/20261006-1018",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 20:00",
    cashierName: "apt. Dewi Sartika",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 52000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-36",
    orderNumber: "POS-1017",
    receiptNumber: "POS/20261006-1017",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 19:35",
    cashierName: "apt. Dewi Sartika",
    customerName: "Halodoc - dr. Surya (HD-9689)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 310000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-37",
    orderNumber: "POS-1016",
    receiptNumber: "POS/20261006-1016",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 19:15",
    cashierName: "apt. Dewi Sartika",
    customerName: "Bu Doctor - dr. Maya (BD-320)",
    pricingMode: "non_resep",
    paymentMethod: "Bu Doctor Telemedicine",
    totalAmount: 175000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-38",
    orderNumber: "POS-1015",
    receiptNumber: "POS/20261006-1015",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 18:50",
    cashierName: "apt. Dewi Sartika",
    customerName: "Fajar Nugraha",
    pricingMode: "non_resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 120000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-39",
    orderNumber: "POS-1014",
    receiptNumber: "POS/20261006-1014",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 18:25",
    cashierName: "apt. Dewi Sartika",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 30000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-40",
    orderNumber: "POS-1013",
    receiptNumber: "POS/20261006-1013",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 18:05",
    cashierName: "apt. Dewi Sartika",
    customerName: "drg. Anita Wijaya",
    pricingMode: "resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 480000,
    status: "paid",
    itemsCount: 5,
  },
  {
    id: "ord-41",
    orderNumber: "POS-1012",
    receiptNumber: "POS/20261006-1012",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 17:40",
    cashierName: "apt. Dewi Sartika",
    customerName: "Bu Apotek - Cust #655",
    pricingMode: "non_resep",
    paymentMethod: "Bu Apotek Order",
    totalAmount: 92000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-42",
    orderNumber: "POS-1011",
    receiptNumber: "POS/20261006-1011",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 17:15",
    cashierName: "apt. Dewi Sartika",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 45000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-43",
    orderNumber: "POS-1010",
    receiptNumber: "POS/20261006-1010",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 16:50",
    cashierName: "apt. Dewi Sartika",
    customerName: "Halodoc - dr. Doni (HD-9620)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 240000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-44",
    orderNumber: "POS-1009",
    receiptNumber: "POS/20261006-1009",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 16:30",
    cashierName: "apt. Dewi Sartika",
    customerName: "Bpk. Sukirman",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 76000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-45",
    orderNumber: "POS-1008",
    receiptNumber: "POS/20261006-1008",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 16:05",
    cashierName: "apt. Dewi Sartika",
    customerName: "Ibu Laksmi Dewi",
    pricingMode: "resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 385000,
    status: "paid",
    itemsCount: 4,
  },
  {
    id: "ord-46",
    orderNumber: "POS-1007",
    receiptNumber: "POS/20261006-1007",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 15:40",
    cashierName: "apt. Dewi Sartika",
    customerName: "Bu Doctor - dr. Agus (BD-299)",
    pricingMode: "non_resep",
    paymentMethod: "Bu Doctor Telemedicine",
    totalAmount: 140000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-47",
    orderNumber: "POS-1006",
    receiptNumber: "POS/20261006-1006",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 15:15",
    cashierName: "apt. Dewi Sartika",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 25000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-48",
    orderNumber: "POS-1005",
    receiptNumber: "POS/20261006-1005",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 14:50",
    cashierName: "apt. Dewi Sartika",
    customerName: "dr. Teguh Wicaksono",
    pricingMode: "non_resep",
    paymentMethod: "Transfer Bank (BCA)",
    totalAmount: 890000,
    status: "paid",
    itemsCount: 8,
  },
  {
    id: "ord-49",
    orderNumber: "POS-1004",
    receiptNumber: "POS/20261006-1004",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 14:20",
    cashierName: "apt. Dewi Sartika",
    customerName: "Ibu Farida Hanum",
    pricingMode: "resep",
    paymentMethod: "QRIS Apotek",
    totalAmount: 295000,
    status: "paid",
    itemsCount: 3,
  },
  {
    id: "ord-50",
    orderNumber: "POS-1003",
    receiptNumber: "POS/20261006-1003",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 13:55",
    cashierName: "apt. Dewi Sartika",
    customerName: "Bu Apotek - Cust #612",
    pricingMode: "non_resep",
    paymentMethod: "Bu Apotek Order",
    totalAmount: 115000,
    status: "paid",
    itemsCount: 2,
  },
  {
    id: "ord-51",
    orderNumber: "POS-1002",
    receiptNumber: "POS/20261006-1002",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 13:30",
    cashierName: "apt. Dewi Sartika",
    customerName: "Pelanggan Umum",
    pricingMode: "non_resep",
    paymentMethod: "Tunai (Cash)",
    totalAmount: 38000,
    status: "paid",
    itemsCount: 1,
  },
  {
    id: "ord-52",
    orderNumber: "POS-1001",
    receiptNumber: "POS/20261006-1001",
    sessionId: "POS/2026/10/00374",
    createdAt: "06/10/2026 13:00",
    cashierName: "apt. Dewi Sartika",
    customerName: "Halodoc - dr. Eka (HD-9580)",
    pricingMode: "resep",
    paymentMethod: "Halodoc Merchant",
    totalAmount: 210000,
    status: "paid",
    itemsCount: 3,
  },
]

export function PosOrdersListTab() {
  const [orders, setOrders] = React.useState<OrderRowData[]>(GENERATED_ORDERS_DATA)
  const [isLoading, setIsLoading] = React.useState(false)
  const [selectedOrder, setSelectedOrder] = React.useState<OrderRowData | null>(null)
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false)
  const [isImportOpen, setIsImportOpen] = React.useState(false)

  const settings = useSettings()
  const allowImportExport = settings.company?.allowExcelImportExport ?? true

  React.useEffect(() => {
    async function loadTransactions() {
      try {
        setIsLoading(true)
        const realData = await posService.getTransactions()
        if (realData && realData.length > 0) {
          const mappedReal: OrderRowData[] = realData.map((t: any) => {
            const rawDate = t.created_at || t.dibuat_pada
            const d = rawDate ? new Date(rawDate) : new Date()
            const dateStr = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`

            const lines = Array.isArray(t.baris_transaksi_kasir) ? t.baris_transaksi_kasir : []
            return {
              id: String(t.id),
              orderNumber: t.nomor_order || `POS-${t.id}`,
              receiptNumber: t.nomor_struk || `POS/${t.id}`,
              sessionId: t.sesi_id || "POS/2026/10/00376",
              createdAt: dateStr,
              cashierName: t.nama_kasir || "Kasir Apotek",
              customerName: t.nama_pelanggan || "Pelanggan Umum",
              pricingMode: t.mode_tarif === "resep" ? "resep" : "non_resep",
              paymentMethod:
                t.metode_bayar === "cash"
                  ? "Tunai (Cash)"
                  : t.metode_bayar === "qris"
                  ? "QRIS Apotek"
                  : t.metode_bayar === "transfer"
                  ? "Transfer Bank (BCA)"
                  : t.metode_bayar || "Non-Tunai",
              totalAmount: Number(t.total_belanja || 0),
              status: "paid",
              itemsCount:
                lines.length > 0
                  ? lines.reduce((acc: number, l: any) => acc + Number(l.jumlah_item || 1), 0)
                  : 1,
              rawItems: lines,
            }
          })
          setOrders([
            ...mappedReal,
            ...GENERATED_ORDERS_DATA.filter(
              (g) => !mappedReal.some((m) => m.orderNumber === g.orderNumber)
            ),
          ])
        }
      } catch (err) {
        console.warn("Gagal memuat transaksi kasir dari Supabase:", err)
      } finally {
        setIsLoading(false)
      }
    }
    loadTransactions()
  }, [])

  const handleOpenReceipt = (order: OrderRowData) => {
    setSelectedOrder(order)
    setReceiptModalOpen(true)
  }

  const handleBulkExport = (selected: OrderRowData[]) => {
    exportToCsv(
      `Riwayat_Order_POS_Terpilih_${new Date().toISOString().slice(0, 10)}.csv`,
      [
        { key: "orderNumber", label: "Referensi Order" },
        { key: "receiptNumber", label: "Nomor Struk" },
        { key: "sessionId", label: "Sesi Kasir" },
        { key: "createdAt", label: "Tanggal & Jam" },
        { key: "cashierName", label: "Kasir" },
        { key: "customerName", label: "Pelanggan" },
        {
          key: "pricingMode",
          label: "Tarif",
          format: (v) => (v === "resep" ? "Resep Dokter" : "Non-Resep"),
        },
        { key: "paymentMethod", label: "Metode Bayar" },
        { key: "totalAmount", label: "Total (Rp)" },
        { key: "status", label: "Status" },
      ],
      selected
    )
  }

  // Ekspor Seluruh Riwayat Order Kasir ke Spreadsheet CSV / Excel
  const handleExportAllOrders = () => {
    const today = new Date().toISOString().slice(0, 10)
    exportToCsv(
      `Riwayat_Order_POS_Semua_${today}.csv`,
      [
        { key: "orderNumber", label: "Referensi Order" },
        { key: "receiptNumber", label: "Nomor Struk" },
        { key: "sessionId", label: "Sesi Kasir" },
        { key: "createdAt", label: "Tanggal & Jam" },
        { key: "cashierName", label: "Kasir" },
        { key: "customerName", label: "Pelanggan" },
        {
          key: "pricingMode",
          label: "Tarif",
          format: (v) => (v === "resep" ? "Resep Dokter" : "Non-Resep"),
        },
        { key: "paymentMethod", label: "Metode Bayar" },
        { key: "totalAmount", label: "Total (Rp)" },
        { key: "status", label: "Status" },
      ],
      orders
    )
  }

  // Unduh Template Format CSV untuk Impor Riwayat Transaksi Kasir
  const handleDownloadTemplate = () => {
    downloadTemplate(
      "template_riwayat_order_pos.csv",
      [
        { key: "orderNumber", label: "Referensi Order", sample: "POS-2001", required: true },
        { key: "receiptNumber", label: "Nomor Struk", sample: "POS/20261011-2001" },
        { key: "cashierName", label: "Nama Kasir", sample: "Siti Rahma (Kasir Shift 2)", required: true },
        { key: "customerName", label: "Pelanggan", sample: "Pelanggan Umum" },
        { key: "pricingMode", label: "Mode Tarif", sample: "non_resep", description: "non_resep / resep" },
        { key: "paymentMethod", label: "Metode Bayar", sample: "cash", description: "cash / qris / transfer" },
        { key: "totalAmount", label: "Total Belanja", sample: 75000, required: true },
        { key: "date", label: "Tanggal & Jam", sample: "11/10/2026 14:30" },
      ]
    )
  }

  // Impor Riwayat Transaksi Kasir dari Berkas CSV / Odoo pos.order
  const handleImportOrders = async (rows: Record<string, string>[]) => {
    const newItems: Array<{
      orderNumber: string
      receiptNumber: string
      cashierName: string
      customerName: string
      pricingMode?: "non_resep" | "resep"
      paymentMethod?: string
      subtotal: number
      tax?: number
      totalAmount: number
      createdAt?: string
    }> = []

    for (const row of rows) {
      const orderNumber = (
        row["Referensi Order"] ||
        row["nomor_order"] ||
        row["orderNumber"] ||
        row["pos_reference"] ||
        `POS-${Date.now().toString().slice(-4)}`
      ).trim()

      const receiptNumber = (
        row["Nomor Struk"] ||
        row["nomor_struk"] ||
        row["receiptNumber"] ||
        `POS/${orderNumber}`
      ).trim()

      const cashierName = (row["Nama Kasir"] || row["Kasir"] || row["cashier"] || row["user_id"] || "Kasir Apotek").trim()
      const customerName = (row["Pelanggan"] || row["Nama Pelanggan"] || row["partner_id"] || "Pelanggan Umum").trim()
      const rawMode = (row["Mode Tarif"] || row["Tarif"] || row["pricingMode"] || "").toLowerCase()
      const pricingMode: "non_resep" | "resep" = rawMode.includes("resep") ? "resep" : "non_resep"
      const rawMethod = (row["Metode Bayar"] || row["Metode"] || row["paymentMethod"] || "cash").toLowerCase()
      const paymentMethod = rawMethod.includes("qris") ? "qris" : rawMethod.includes("transfer") ? "transfer" : "cash"
      const totalAmount = Number(row["Total Belanja"] || row["Total"] || row["totalAmount"] || row["amount_total"] || 0)
      const rawDate = (row["Tanggal & Jam"] || row["Tanggal"] || row["date_order"] || "").trim()

      newItems.push({
        orderNumber,
        receiptNumber,
        cashierName,
        customerName,
        pricingMode,
        paymentMethod,
        subtotal: totalAmount,
        tax: 0,
        totalAmount,
        createdAt: rawDate ? new Date(rawDate).toISOString() : new Date().toISOString(),
      })
    }

    if (newItems.length > 0) {
      const success = await posService.importTransactionsBulk(newItems)
      if (success) {
        const realData = await posService.getTransactions()
        if (realData && realData.length > 0) {
          const mappedReal: OrderRowData[] = realData.map((t: any) => {
            const rawDate = t.created_at || t.dibuat_pada
            const d = rawDate ? new Date(rawDate) : new Date()
            const dateStr = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`
            const lines = Array.isArray(t.baris_transaksi_kasir) ? t.baris_transaksi_kasir : []
            return {
              id: String(t.id),
              orderNumber: t.nomor_order || `POS-${t.id}`,
              receiptNumber: t.nomor_struk || `POS/${t.id}`,
              sessionId: t.sesi_id || "POS/2026/10/00376",
              createdAt: dateStr,
              cashierName: t.nama_kasir || "Kasir Apotek",
              customerName: t.nama_pelanggan || "Pelanggan Umum",
              pricingMode: t.mode_tarif === "resep" ? "resep" : "non_resep",
              paymentMethod:
                t.metode_bayar === "cash"
                  ? "Tunai (Cash)"
                  : t.metode_bayar === "qris"
                  ? "QRIS Apotek"
                  : t.metode_bayar === "transfer"
                  ? "Transfer Bank (BCA)"
                  : t.metode_bayar || "Non-Tunai",
              totalAmount: Number(t.total_belanja || 0),
              status: "paid",
              itemsCount: lines.length > 0 ? lines.reduce((acc: number, l: any) => acc + Number(l.jumlah_item || 1), 0) : 1,
              rawItems: lines,
            }
          })
          setOrders([
            ...mappedReal,
            ...GENERATED_ORDERS_DATA.filter((g) => !mappedReal.some((m) => m.orderNumber === g.orderNumber)),
          ])
        }
      }
    }
  }

  const columns = React.useMemo<ColumnDef<OrderRowData>[]>(
    () => [
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Pilih semua baris"
            className="translate-y-[2px]"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Pilih baris"
            className="translate-y-[2px]"
          />
        ),
        enableSorting: false,
        enableHiding: false,
        size: 40,
      },
      {
        accessorKey: "orderNumber",
        header: ({ column }) => (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Referensi Order
            <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
          </Button>
        ),
        cell: ({ row }) => {
          const ref = row.original.receiptNumber || row.original.orderNumber
          const queueNum = row.original.orderNumber.replace(/^(POS-|ORD-)/, "")
          return (
            <button
              type="button"
              onClick={() => handleOpenReceipt(row.original)}
              className="font-mono text-xs font-semibold text-foreground hover:text-emerald-600 hover:underline cursor-pointer text-left transition-colors flex items-center gap-1.5"
            >
              <span>{ref}</span>
              {queueNum && queueNum !== ref && (
                <span className="font-sans text-[10px] px-1.5 py-0.2 rounded border border-border text-muted-foreground font-normal">
                  #{queueNum}
                </span>
              )}
            </button>
          )
        },
        size: 160,
      },
      {
        accessorKey: "sessionId",
        header: "Sesi Kasir",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.sessionId}
          </span>
        ),
        size: 140,
      },
      {
        accessorKey: "createdAt",
        header: "Tanggal & Jam",
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.createdAt}
          </span>
        ),
        size: 130,
      },
      {
        accessorKey: "cashierName",
        header: "Kasir",
        cell: ({ row }) => (
          <span className="text-xs font-medium text-foreground">
            {row.original.cashierName}
          </span>
        ),
        size: 160,
      },
      {
        accessorKey: "customerName",
        header: "Pelanggan",
        cell: ({ row }) => (
          <span className="text-xs text-foreground truncate block max-w-[200px]" title={row.original.customerName}>
            {row.original.customerName}
          </span>
        ),
        size: 180,
      },
      {
        accessorKey: "paymentMethod",
        header: "Metode Bayar",
        cell: ({ row }) => (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border border-border bg-muted/60 text-foreground">
            {row.original.paymentMethod}
          </span>
        ),
        size: 140,
      },
      {
        accessorKey: "totalAmount",
        header: ({ column }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              className="-mr-3 h-8 text-xs font-semibold text-foreground hover:bg-transparent cursor-pointer"
              onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            >
              Total Transaksi
              <ArrowUpDown className="ml-1.5 size-3 text-muted-foreground" />
            </Button>
          </div>
        ),
        cell: ({ row }) => (
          <div className="text-right font-mono font-semibold text-xs text-foreground pr-1">
            Rp {row.original.totalAmount.toLocaleString("id-ID")}
          </div>
        ),
        size: 140,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: () => (
          <div className="text-center">
            <StatusBadge variant="success">Lunas</StatusBadge>
          </div>
        ),
        size: 90,
      },
      {
        id: "actions",
        header: () => null,
        size: 42,
        minSize: 40,
        maxSize: 45,
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    aria-label="Opsi tindakan order"
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={() => handleOpenReceipt(row.original)}
                  className="cursor-pointer text-xs gap-2"
                >
                  <Receipt className="size-3.5" />
                  <span>Lihat & Cetak Struk</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        <div>
          <h2 className="text-lg font-bold text-foreground">
            Daftar Order Penjualan Kasir (POS Orders)
          </h2>
        </div>

        {allowImportExport && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsImportOpen(true)}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
              title="Impor riwayat order kasir dari berkas CSV/Excel"
              aria-label="Impor Riwayat Order"
            >
              <Upload className="size-3.5" />
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleExportAllOrders}
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground border-border hover:bg-muted cursor-pointer"
              title="Ekspor seluruh riwayat order POS ke spreadsheet CSV"
              aria-label="Ekspor Riwayat Order"
            >
              <Download className="size-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Main Reusable DataTable dengan Resizable Column */}
      <div className="bg-card border border-border rounded-lg p-4 shadow-xs">
        <DataTable
          columns={columns}
          data={orders}
          searchKey="orderNumber"
          searchPlaceholder="Cari nomor order atau referensi..."
          defaultPageSize={20}
          isLoading={isLoading}
          renderBulkActions={(selectedRows) =>
            allowImportExport ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkExport(selectedRows)}
                className="h-7 text-xs bg-white dark:bg-card border-border hover:bg-muted cursor-pointer"
              >
                <Download className="size-3.5 mr-1.5 text-muted-foreground" />
                Ekspor {selectedRows.length} Order Terpilih
              </Button>
            ) : null
          }
        />
      </div>

      {/* Modal Preview Struk Kasir */}
      {selectedOrder && (
        <ActionModal
          open={receiptModalOpen}
          onOpenChange={setReceiptModalOpen}
          title={`Struk Kasir: ${selectedOrder.orderNumber}`}
          description={`Diterbitkan oleh ${selectedOrder.cashierName} • ${selectedOrder.createdAt}`}
          confirmLabel="Cetak"
          onConfirm={() => window.print()}
        >
          <div className="flex justify-center p-2 bg-neutral-100 dark:bg-neutral-900 rounded-lg">
            <PosThermalReceipt
              items={
                selectedOrder.rawItems && selectedOrder.rawItems.length > 0
                  ? selectedOrder.rawItems.map((it: any) => ({
                      product: {
                        id: String(it.produk_id || it.id || "prod-item"),
                        name: it.nama_produk || "Obat Farmasi",
                        sku: "MED-001",
                        barcode: "",
                        category: "Farmasi",
                        uom: it.satuan_uom || "Pcs",
                        buyPrice: Math.round(Number(it.harga_satuan || 0) * 0.7),
                        sellPrice: Number(it.harga_satuan || 0),
                        stock: 100,
                        minStock: 10,
                        maxStock: 500,
                        location: "Rak Utama",
                        status: "available" as const,
                      },
                      qty: Number(it.jumlah_item || 1),
                      unitPrice: Number(it.harga_satuan || 0),
                      discountPercent: Number(it.diskon_persen || 0),
                    }))
                  : [
                      {
                        product: {
                          id: "prod-item-1",
                          name:
                            selectedOrder.pricingMode === "resep"
                              ? "Racikan Resep Dokter / Obat Keras"
                              : "Obat Bebas & Kebutuhan Farmasi",
                          sku: "MED-001",
                          barcode: "",
                          category: "Farmasi",
                          uom: "Pcs",
                          buyPrice: Math.round(selectedOrder.totalAmount * 0.7),
                          sellPrice: selectedOrder.totalAmount,
                          stock: 100,
                          minStock: 10,
                          maxStock: 500,
                          location: "Rak Utama",
                          status: "available" as const,
                        },
                        qty: 1,
                        unitPrice: selectedOrder.totalAmount,
                        discountPercent: 0,
                      },
                    ]
              }
              subtotal={selectedOrder.totalAmount}
              tax={0}
              total={selectedOrder.totalAmount}
              orderNumber={selectedOrder.orderNumber}
              receiptNumber={selectedOrder.receiptNumber}
              date={selectedOrder.createdAt}
              cashierName={selectedOrder.cashierName}
              customerName={selectedOrder.customerName}
              pricingMode={selectedOrder.pricingMode}
              paymentMethod={
                selectedOrder.paymentMethod.toLowerCase().includes("tunai") ? "cash" : "card"
              }
              cashTendered={selectedOrder.totalAmount}
              changeDue={0}
              pharmacyName={
                settings.receipt?.headerLine || settings.company?.name || "OperoPOS Farma"
              }
              pharmacyAddress={
                settings.company?.address || "Jalan Wonorejo Selatan I Kav 102"
              }
              pharmacyPhone={settings.company?.phone || "081245712002"}
              showLogo={settings.receipt?.showLogo ?? true}
              logoUrl={settings.receipt?.logoUrl || settings.company?.logoUrl}
            />
          </div>
        </ActionModal>
      )}

      {/* Import Modal */}
      <ImportModal
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
        title="Impor Riwayat Order Kasir POS"
        description="Unggah berkas CSV atau spreadsheet Excel untuk menambahkan rekaman riwayat transaksi penjualan kasir (pos.order)."
        templateFilename="template_riwayat_order_pos.csv"
        onDownloadTemplate={handleDownloadTemplate}
        onImportData={handleImportOrders}
        requiredHeaders={["Referensi Order", "Total Belanja"]}
      />
    </div>
  )
}

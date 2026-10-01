import type { ColumnDef } from "@tanstack/react-table"
import { Table as TableIcon, ArrowUpDown } from "lucide-react"
import { DataTable } from "@/components/common/DataTable"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export interface MedicineProduct {
  id: string
  sku: string
  name: string
  category: string
  stock: number
  uom: string
  price: number
  status: "available" | "low_stock" | "out_of_stock"
}

const mockMedicines: MedicineProduct[] = [
  {
    id: "1",
    sku: "MED-00101",
    name: "Paracetamol 500mg Tablet",
    category: "Obat Bebas",
    stock: 140,
    uom: "Strip",
    price: 6500,
    status: "available",
  },
  {
    id: "2",
    sku: "MED-00102",
    name: "Amoxicillin 500mg Kapsul",
    category: "Obat Keras",
    stock: 12,
    uom: "Strip",
    price: 18000,
    status: "low_stock",
  },
  {
    id: "3",
    sku: "MED-00103",
    name: "Antasida Doen Tablet Kunyah",
    category: "Obat Bebas",
    stock: 85,
    uom: "Strip",
    price: 5000,
    status: "available",
  },
  {
    id: "4",
    sku: "MED-00104",
    name: "Cetirizine 10mg Tablet",
    category: "Obat Keras",
    stock: 4,
    uom: "Strip",
    price: 12500,
    status: "low_stock",
  },
  {
    id: "5",
    sku: "MED-00105",
    name: "Vitamin C 500mg Botol",
    category: "Suplemen",
    stock: 0,
    uom: "Botol",
    price: 45000,
    status: "out_of_stock",
  },
  {
    id: "6",
    sku: "MED-00106",
    name: "Ibuprofen 400mg Kaplet",
    category: "Obat Bebas Terbatas",
    stock: 62,
    uom: "Strip",
    price: 8000,
    status: "available",
  },
  {
    id: "7",
    sku: "MED-00107",
    name: "Omeprazole 20mg Kapsul",
    category: "Obat Keras",
    stock: 35,
    uom: "Strip",
    price: 22000,
    status: "available",
  },
  {
    id: "8",
    sku: "MED-00108",
    name: "Kasa Steril 16x16 Kotak",
    category: "Alat Kesehatan",
    stock: 50,
    uom: "Kotak",
    price: 9500,
    status: "available",
  },
]

export function DataTableSection() {
  const columns: ColumnDef<MedicineProduct>[] = [
    {
      id: "select",
      size: 40,
      minSize: 40,
      maxSize: 40,
      header: ({ table }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(!!checked)}
            aria-label="Pilih semua baris"
          />
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-center">
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(!!checked)}
            aria-label="Pilih baris"
          />
        </div>
      ),
      enableSorting: false,
      enableResizing: false,
    },
    {
      accessorKey: "sku",
      header: "Kode SKU",
      size: 110,
      minSize: 90,
      cell: ({ row }) => (
        <span className="font-mono text-xs font-semibold text-foreground">
          {row.getValue("sku")}
        </span>
      ),
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
          >
            Nama Produk Farmasi
            <ArrowUpDown className="ml-1 size-3" />
          </Button>
        )
      },
      size: 260,
      minSize: 180,
      cell: ({ row }) => (
        <div className="font-medium text-foreground text-xs truncate">
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "category",
      header: "Kategori",
      size: 140,
      minSize: 110,
      cell: ({ row }) => (
        <span className="text-xs text-muted-foreground truncate block">
          {row.getValue("category")}
        </span>
      ),
    },
    {
      accessorKey: "stock",
      header: ({ column }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-3 h-8 text-xs font-medium text-foreground hover:bg-muted"
        >
          Stok Fisik
          <ArrowUpDown className="ml-1 size-3" />
        </Button>
      ),
      size: 110,
      minSize: 90,
      cell: ({ row }) => {
        const stock = row.original.stock
        const uom = row.original.uom
        return (
          <span className="font-mono text-xs text-foreground">
            {stock} {uom}
          </span>
        )
      },
    },
    {
      accessorKey: "price",
      header: () => (
        <div className="text-right w-full pr-1 font-medium">Harga Satuan</div>
      ),
      size: 130,
      minSize: 100,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("price"))
        const formatted = new Intl.NumberFormat("id-ID", {
          style: "currency",
          currency: "IDR",
          maximumFractionDigits: 0,
        }).format(amount)
        return <div className="text-right font-mono text-xs text-foreground pr-1">{formatted}</div>
      },
    },
    {
      accessorKey: "status",
      header: "Status Stok",
      size: 120,
      minSize: 100,
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        if (status === "available") {
          return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-foreground text-background">
              Tersedia
            </span>
          )
        }
        if (status === "low_stock") {
          return (
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border border-border bg-muted text-foreground">
              Stok Kritis
            </span>
          )
        }
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-red-600 text-white">
            Habis
          </span>
        )
      },
    },
  ]

  return (
    <Card className="border-border">
      <CardHeader>
        <div className="flex items-center gap-2">
          <TableIcon className="size-4 text-foreground" />
          <CardTitle>Tabel Data Interaktif (TanStack Table)</CardTitle>
        </div>
        <CardDescription>
          Tabel data interaktif bergaya Odoo list view dengan TanStack Table. Mendukung seleksi baris (checkbox), kolom yang dapat diubah ukurannya (drag resize), penyortiran kolom, dan pencarian instan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={mockMedicines}
          searchKey="name"
          searchPlaceholder="Cari nama obat (contoh: Paracetamol)..."
        />
      </CardContent>
    </Card>
  )
}

import * as React from "react"
import type {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
} from "@tanstack/react-table"
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { SearchInput } from "./SearchInput"
import { cn } from "@/lib/utils"
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  X,
} from "lucide-react"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchKey?: string
  searchPlaceholder?: string
  defaultPageSize?: number
  isLoading?: boolean
  renderBulkActions?: (selectedRows: TData[], clearSelection: () => void) => React.ReactNode
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Cari data...",
  defaultPageSize = 20,
  isLoading = false,
  renderBulkActions,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [rowSelection, setRowSelection] = React.useState({})

  const table = useReactTable({
    data,
    columns,
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      sorting,
      columnFilters,
      rowSelection,
    },
    initialState: {
      pagination: {
        pageSize: defaultPageSize,
      },
    },
  })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {searchKey ? (
          <div className="w-full max-w-sm">
            <SearchInput
              placeholder={searchPlaceholder}
              value={(table.getColumn(searchKey)?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                table.getColumn(searchKey)?.setFilterValue(event.target.value)
              }
              onClear={() => table.getColumn(searchKey)?.setFilterValue("")}
            />
          </div>
        ) : <div />}

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Total {table.getFilteredRowModel().rows.length} baris</span>
        </div>
      </div>

      {/* Bilah Aksi Massal Melayang (Floating Bottom Bulk Actions Dock - Tanpa Layout Shift) */}
      {table.getFilteredSelectedRowModel().rows.length > 0 && renderBulkActions && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2 bg-card border border-border rounded-full shadow-2xl text-xs animate-in fade-in-0 zoom-in-95 duration-150 max-w-[94vw] overflow-x-auto">
          <div className="flex items-center gap-2 pr-3 border-r border-border shrink-0">
            <span className="font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-semibold text-[11px]">
              {table.getFilteredSelectedRowModel().rows.length}
            </span>
            <span className="font-medium text-foreground whitespace-nowrap">
              dipilih
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap shrink-0">
            {renderBulkActions(
              table.getFilteredSelectedRowModel().rows.map((r) => r.original),
              () => setRowSelection({})
            )}
          </div>
          <button
            type="button"
            onClick={() => setRowSelection({})}
            className="p-1 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer shrink-0 ml-0.5"
            title="Batal pilih semua"
            aria-label="Batal pilih semua"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}

      <div className="rounded-md border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table
            style={{ width: table.getTotalSize(), minWidth: "100%" }}
            className="table-fixed border-collapse"
          >
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="border-b border-border bg-transparent hover:bg-transparent">
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead
                        key={header.id}
                        style={{
                          width: header.getSize(),
                          minWidth: header.column.columnDef.minSize ?? 40,
                        }}
                        className="relative text-muted-foreground font-medium text-xs select-none group/th h-9 px-3 border-r border-border/40 last:border-r-0"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                        {/* Odoo-style Resizer Bar */}
                        {header.column.getCanResize() && (
                          <div
                            onDoubleClick={() => header.column.resetSize()}
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className={cn(
                              "absolute top-0 right-0 h-full w-1.5 cursor-col-resize select-none touch-none hover:bg-neutral-400 active:bg-neutral-600 transition-colors z-10",
                              header.column.getIsResizing() && "bg-neutral-800 dark:bg-neutral-200 w-1.5"
                            )}
                            title="Tarik untuk mengubah lebar kolom"
                          />
                        )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-36 text-center text-muted-foreground"
                  >
                    <div className="flex flex-col items-center justify-center gap-2.5 py-6">
                      <Loader2 className="size-5 animate-spin text-emerald-600" />
                      <span className="text-xs font-medium text-muted-foreground tracking-tight">
                        Memuat data...
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    className="border-b border-border hover:bg-muted/30 transition-colors data-[state=selected]:bg-muted/60"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        style={{
                          width: cell.column.getSize(),
                          minWidth: cell.column.columnDef.minSize ?? 40,
                        }}
                        className="py-2 px-3 border-r border-border/30 last:border-r-0 text-xs truncate"
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-muted-foreground"
                  >
                    Tidak ada data yang ditemukan.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground px-1 gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <span>
            Halaman {table.getState().pagination.pageIndex + 1} dari{" "}
            {table.getPageCount() || 1}
          </span>
          <span className="text-muted-foreground/60">&bull;</span>
          <div className="flex items-center gap-1.5">
            <span>Baris:</span>
            <Select
              value={String(table.getState().pagination.pageSize)}
              onValueChange={(val) => {
                if (val) table.setPageSize(Number(val))
              }}
            >
              <SelectTrigger size="sm" className="h-7 w-auto min-w-[58px] text-xs px-2 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent side="top" className="min-w-[64px]">
                {[10, 20, 50, 100].map((size) => (
                  <SelectItem key={size} value={String(size)} className="text-xs">
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <span className="text-muted-foreground/60 hidden md:inline">&bull;</span>
          <span className="italic text-[11px] hidden md:inline">
            Tarik pembatas kolom pada header untuk menyesuaikan ukuran kolom.
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            className="h-8 w-8 p-0"
            aria-label="Halaman pertama"
            title="Halaman pertama"
          >
            <ChevronsLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="h-8 w-8 p-0"
            aria-label="Halaman sebelumnya"
            title="Halaman sebelumnya"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="h-8 w-8 p-0"
            aria-label="Halaman berikutnya"
            title="Halaman berikutnya"
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            className="h-8 w-8 p-0"
            aria-label="Halaman terakhir"
            title="Halaman terakhir"
          >
            <ChevronsRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

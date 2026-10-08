import * as React from "react"
import {
  Banknote,
  QrCode,
  Building,
  Smartphone,
  ShieldCheck,
  Plus,
  Pencil,
  Trash2,
  AlertCircle,
  CreditCard,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { ActionModal, FormSelect, StatusBadge } from "@/components/common"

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

const defaultChannels: PaymentChannel[] = [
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

export function PaymentMethodsTab() {
  const [channels, setChannels] = React.useState<PaymentChannel[]>(() => {
    const saved = localStorage.getItem("operopos_payment_channels")
    return saved ? JSON.parse(saved) : defaultChannels
  })

  const [filterType, setFilterType] = React.useState<string>("all")
  const [isModalOpen, setIsModalOpen] = React.useState(false)
  const [editingChannel, setEditingChannel] = React.useState<PaymentChannel | null>(null)

  // Form states
  const [formName, setFormName] = React.useState("")
  const [formCode, setFormCode] = React.useState("")
  const [formType, setFormType] = React.useState<PaymentChannel["type"]>("bank_transfer")
  const [formAccount, setFormAccount] = React.useState("")
  const [formHolder, setFormHolder] = React.useState("")
  const [formInstructions, setFormInstructions] = React.useState("")

  const saveToStorage = (updated: PaymentChannel[]) => {
    setChannels(updated)
    localStorage.setItem("operopos_payment_channels", JSON.stringify(updated))
  }

  const handleToggleActive = (id: string) => {
    const updated = channels.map((c) =>
      c.id === id ? { ...c, isActive: !c.isActive } : c
    )
    saveToStorage(updated)
  }

  const handleOpenAdd = () => {
    setEditingChannel(null)
    setFormName("")
    setFormCode("")
    setFormType("bank_transfer")
    setFormAccount("")
    setFormHolder("")
    setFormInstructions("")
    setIsModalOpen(true)
  }

  const handleOpenEdit = (channel: PaymentChannel) => {
    setEditingChannel(channel)
    setFormName(channel.name)
    setFormCode(channel.code)
    setFormType(channel.type)
    setFormAccount(channel.accountNumber || "")
    setFormHolder(channel.accountHolder || "")
    setFormInstructions(channel.instructions || "")
    setIsModalOpen(true)
  }

  const handleSaveModal = () => {
    if (!formName.trim()) return

    if (editingChannel) {
      const updated = channels.map((c) =>
        c.id === editingChannel.id
          ? {
              ...c,
              name: formName.trim(),
              code: formCode.trim() || c.code,
              type: formType,
              accountNumber: formAccount.trim(),
              accountHolder: formHolder.trim(),
              instructions: formInstructions.trim(),
            }
          : c
      )
      saveToStorage(updated)
    } else {
      const newChannel: PaymentChannel = {
        id: `pay-${Date.now()}`,
        name: formName.trim(),
        code: formCode.trim() || `PAY-${Date.now().toString().slice(-4)}`,
        type: formType,
        accountNumber: formAccount.trim(),
        accountHolder: formHolder.trim(),
        isActive: true,
        instructions: formInstructions.trim(),
      }
      saveToStorage([...channels, newChannel])
    }
    setIsModalOpen(false)
  }

  const handleDelete = (id: string) => {
    const updated = channels.filter((c) => c.id !== id)
    saveToStorage(updated)
  }

  const filteredChannels = channels.filter((c) => {
    if (filterType === "all") return true
    return c.type === filterType
  })

  const getChannelIcon = (type: PaymentChannel["type"]) => {
    switch (type) {
      case "cash":
        return <Banknote className="size-4 text-emerald-600" />
      case "qris":
        return <QrCode className="size-4 text-emerald-600" />
      case "bank_transfer":
        return <Building className="size-4 text-emerald-600" />
      case "aggregator":
        return <Smartphone className="size-4 text-emerald-600" />
      case "insurance":
        return <ShieldCheck className="size-4 text-emerald-600" />
      default:
        return <CreditCard className="size-4 text-emerald-600" />
    }
  }

  const getTypeLabel = (type: PaymentChannel["type"]) => {
    switch (type) {
      case "cash":
        return "Tunai"
      case "qris":
        return "QRIS"
      case "bank_transfer":
        return "Transfer Bank"
      case "aggregator":
        return "Resep Online"
      case "insurance":
        return "Asuransi TPA"
      default:
        return type
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Info & Tombol Tambah */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Kanal & Metode Pembayaran Kasir POS
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Kelola metode pembayaran yang tersedia di kasir. Non-tunai & platform online divalidasi secara manual oleh kasir.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={handleOpenAdd}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 cursor-pointer shrink-0"
        >
          <Plus className="size-3.5 mr-1.5" />
          Tambah Metode Pembayaran
        </Button>
      </div>

      {/* Filter Kategori Kanal */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-border pb-2 text-xs">
        {[
          { id: "all", label: "Semua Kanal" },
          { id: "cash", label: "Tunai" },
          { id: "qris", label: "QRIS" },
          { id: "bank_transfer", label: "Transfer Bank" },
          { id: "aggregator", label: "Platform Resep Online" },
          { id: "insurance", label: "Asuransi TPA" },
        ].map((f) => {
          const isActive = filterType === f.id
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1 rounded-md text-xs transition-colors shrink-0 cursor-pointer ${
                isActive
                  ? "bg-foreground text-background font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Daftar Kartu Kanal Pembayaran */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredChannels.map((channel) => (
          <Card
            key={channel.id}
            className={`border transition-all ${
              channel.isActive
                ? "border-border bg-card shadow-2xs"
                : "border-border/60 bg-muted/10 opacity-70"
            }`}
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="size-8 rounded-md bg-background border border-border flex items-center justify-center shrink-0">
                    {getChannelIcon(channel.type)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        {channel.name}
                      </span>
                      <StatusBadge
                        variant={channel.isActive ? "success" : "neutral"}
                      >
                        {getTypeLabel(channel.type)}
                      </StatusBadge>
                    </div>
                    {channel.accountNumber && (
                      <div className="text-[11px] font-mono text-muted-foreground mt-0.5">
                        {channel.accountNumber}{" "}
                        {channel.accountHolder && `(${channel.accountHolder})`}
                      </div>
                    )}
                  </div>
                </div>

                {/* Toggle Aktif / Nonaktif */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {channel.isActive ? "Aktif" : "Nonaktif"}
                  </span>
                  <Switch
                    checked={channel.isActive}
                    onCheckedChange={() => handleToggleActive(channel.id)}
                    disabled={channel.isSystemDefault}
                  />
                </div>
              </div>

              {/* Panduan Validasi Kasir */}
              {channel.instructions && (
                <div className="text-[11px] text-muted-foreground bg-background rounded-md p-2.5 border border-border/70 flex items-start gap-2">
                  <AlertCircle className="size-3.5 text-muted-foreground shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{channel.instructions}</span>
                </div>
              )}

              {/* Tombol Aksi Edit & Hapus */}
              <div className="flex items-center justify-between pt-1 border-t border-border/60 text-xs">
                <span className="text-[10px] font-mono text-muted-foreground">
                  KODE: {channel.code}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleOpenEdit(channel)}
                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <Pencil className="size-3 mr-1" />
                    Ubah
                  </Button>
                  {!channel.isSystemDefault && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(channel.id)}
                      className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <Trash2 className="size-3 mr-1" />
                      Hapus
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal Tambah / Ubah Kanal Pembayaran */}
      <ActionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        title={editingChannel ? "Ubah Metode Pembayaran" : "Tambah Metode Pembayaran Baru"}
        confirmLabel="Simpan Metode"
        onConfirm={handleSaveModal}
      >
        <div className="space-y-3.5 text-xs">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nama Kanal Pembayaran *
            </label>
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Contoh: QRIS BCA, Transfer Mandiri, Halodoc..."
              className="h-8 text-xs bg-background"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Tipe Pembayaran *
              </label>
              <FormSelect
                value={formType}
                onValueChange={(val) => setFormType(val as PaymentChannel["type"])}
                options={[
                  { value: "cash", label: "Tunai (Cash Fisik)" },
                  { value: "qris", label: "QRIS Standar BI" },
                  { value: "bank_transfer", label: "Transfer Bank" },
                  { value: "aggregator", label: "Platform Resep Online" },
                  { value: "insurance", label: "Asuransi Kesehatan (TPA)" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Kode Ringkas POS
              </label>
              <Input
                value={formCode}
                onChange={(e) => setFormCode(e.target.value.toUpperCase())}
                placeholder="Contoh: TF-MDR, INHEALTH..."
                className="h-8 text-xs font-mono bg-background"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Nomor Rekening / ID Partner Merchant
            </label>
            <Input
              value={formAccount}
              onChange={(e) => setFormAccount(e.target.value)}
              placeholder="Contoh: No Rekening 123-456-7890 / NMID ID1029384819"
              className="h-8 text-xs font-mono bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Atas Nama Rekening / Instansi
            </label>
            <Input
              value={formHolder}
              onChange={(e) => setFormHolder(e.target.value)}
              placeholder="Contoh: Apotek Sehat Farma"
              className="h-8 text-xs bg-background"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Instruksi Kasir
            </label>
            <Input
              value={formInstructions}
              onChange={(e) => setFormInstructions(e.target.value)}
              placeholder="Panduan bagi kasir saat memilih metode ini (misal: cek mutasi, input kode order)"
              className="h-8 text-xs bg-background"
            />
          </div>
        </div>
      </ActionModal>
    </div>
  )
}

import * as React from "react"
import {
  ArrowLeft,
  Plus,
  Building2,
  User,
  Mail,
  Phone,
  Globe,
  TrendingUp,
  ShoppingCart,
  Receipt,
  Users,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DocumentChatter, FormSelect, StatusBadge, type ChatterLogItem } from "@/components/common"
import { purchasesService, invoicingService } from "@/services"
import type { Contact, PurchaseOrder, Invoice } from "@/data/mockData"

interface ContactFormViewProps {
  contact: Contact | null
  allContacts: Contact[]
  onBack: () => void
  onSave: (contactData: Omit<Contact, "id"> & { id?: string }) => Promise<void>
  onNewContact: () => void
  onSelectContact: (contact: Contact) => void
}

export function ContactFormView({
  contact,
  allContacts,
  onBack,
  onSave,
  onNewContact,
  onSelectContact,
}: ContactFormViewProps) {
  // Form states
  const [name, setName] = React.useState(contact?.name || "")
  const [isCompany, setIsCompany] = React.useState(contact?.isCompany ?? true)
  const [role, setRole] = React.useState<"customer" | "vendor" | "both">(contact?.role || "vendor")
  const [email, setEmail] = React.useState(contact?.email && contact.email !== "-" ? contact.email : "")
  const [phone, setPhone] = React.useState(contact?.phone && contact.phone !== "-" ? contact.phone : "")
  const [city, setCity] = React.useState(contact?.city && contact.city !== "-" ? contact.city : "Jakarta")
  const [address, setAddress] = React.useState(contact?.address && contact.address !== "-" ? contact.address : "")
  const [street2, setStreet2] = React.useState("")
  const [province, setProvince] = React.useState("DKI Jakarta")
  const [postalCode, setPostalCode] = React.useState("10110")
  const [taxId, setTaxId] = React.useState(contact?.taxId && contact.taxId !== "-" ? contact.taxId : "")
  const [bankName, setBankName] = React.useState(contact?.bankName && contact.bankName !== "-" ? contact.bankName : "")
  const [bankAccount, setBankAccount] = React.useState(contact?.bankAccount && contact.bankAccount !== "-" ? contact.bankAccount : "")
  const [jobPosition, setJobPosition] = React.useState("Direktur Operasional")
  const [website, setWebsite] = React.useState("https://operopos.id")
  const [tags, setTags] = React.useState("PBF Resmi, Apotek Mitra")
  const [notes, setNotes] = React.useState("")
  const [activeTab, setActiveTab] = React.useState<"contacts" | "sales_purchase" | "invoicing" | "notes">("contacts")
  const [isSaving, setIsSaving] = React.useState(false)

  // Sinkronkan state jika contact props berubah
  React.useEffect(() => {
    setName(contact?.name || "")
    setIsCompany(contact?.isCompany ?? true)
    setRole(contact?.role || "vendor")
    setEmail(contact?.email && contact.email !== "-" ? contact.email : "")
    setPhone(contact?.phone && contact.phone !== "-" ? contact.phone : "")
    setCity(contact?.city && contact.city !== "-" ? contact.city : "Jakarta")
    setAddress(contact?.address && contact.address !== "-" ? contact.address : "")
    setTaxId(contact?.taxId && contact.taxId !== "-" ? contact.taxId : "")
    setBankName(contact?.bankName && contact.bankName !== "-" ? contact.bankName : "")
    setBankAccount(contact?.bankAccount && contact.bankAccount !== "-" ? contact.bankAccount : "")
  }, [contact])

  // Data riil relasi transaksi kontak
  const [contactPOs, setContactPOs] = React.useState<PurchaseOrder[]>([])
  const [contactInvoices, setContactInvoices] = React.useState<Invoice[]>([])
  const [_isLoadingRelated, setIsLoadingRelated] = React.useState(false)

  const formatRupiah = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)

  React.useEffect(() => {
    let isMounted = true
    async function loadRelatedData() {
      if (!contact) {
        setContactPOs([])
        setContactInvoices([])
        return
      }
      setIsLoadingRelated(true)
      try {
        const getOrdersFn =
          typeof (purchasesService as any).getOrders === "function"
            ? (purchasesService as any).getOrders.bind(purchasesService)
            : purchasesService.getPurchaseOrders.bind(purchasesService)

        const [allPos, allInvs] = await Promise.all([
          getOrdersFn(),
          invoicingService.getInvoices(),
        ])
        if (isMounted) {
          const contactNameLower = (contact.name || "").toLowerCase().trim()
          const matchedPOs = (allPos || []).filter(
            (po: PurchaseOrder) =>
              (contact.id && String(po.vendorId) === String(contact.id)) ||
              (contactNameLower &&
                (po.vendorName || "").toLowerCase().trim() === contactNameLower)
          )
          const matchedInvs = (allInvs || []).filter(
            (inv: Invoice) =>
              contactNameLower &&
              (inv.partnerName || "").toLowerCase().trim() === contactNameLower
          )
          setContactPOs(matchedPOs)
          setContactInvoices(matchedInvs)
        }
      } catch (err) {
        console.error("Gagal memuat relasi kontak:", err)
      } finally {
        if (isMounted) setIsLoadingRelated(false)
      }
    }
    loadRelatedData()
    return () => {
      isMounted = false
    }
  }, [contact])

  // Perhitungan dinamis metrik smart buttons
  const opportunityCount = React.useMemo(() => {
    return contactPOs.filter((po) => po.status === "draft" || po.status === "sent").length
  }, [contactPOs])

  const salesCount = React.useMemo(() => {
    return contactPOs.filter(
      (po) =>
        po.status === "po_confirmed" ||
        po.status === "done" ||
        (po.status as string) === "apj_approved"
    ).length
  }, [contactPOs])

  const billedAmount = React.useMemo(() => {
    if (contactInvoices.length > 0) {
      return contactInvoices.reduce((sum, inv) => sum + (inv.totalAmount || 0), 0)
    }
    return contactPOs
      .filter((po) => po.billingStatus === "billed" || po.billingStatus === "partial")
      .reduce((sum, po) => sum + (po.totalAmount || 0), 0)
  }, [contactInvoices, contactPOs])

  const relatedCount = React.useMemo(() => {
    if (!contact) return 1
    const matching = allContacts.filter(
      (c) =>
        c.id !== contact.id &&
        ((contact.city && c.city === contact.city && c.city !== "-") ||
          (contact.name && c.name.toLowerCase().includes(contact.name.toLowerCase())))
    )
    return Math.max(1, matching.length)
  }, [allContacts, contact])

  // Pager index
  const currentIndex = contact ? allContacts.findIndex((c) => c.id === contact.id) : -1
  const hasPrev = currentIndex > 0
  const hasNext = currentIndex >= 0 && currentIndex < allContacts.length - 1

  const handlePrev = () => {
    if (hasPrev) onSelectContact(allContacts[currentIndex - 1])
  }
  const handleNext = () => {
    if (hasNext) onSelectContact(allContacts[currentIndex + 1])
  }

  const handleSave = async () => {
    if (!name.trim()) return
    try {
      setIsSaving(true)
      await onSave({
        id: contact?.id,
        name: name.trim(),
        isCompany,
        role,
        email: email.trim() || "-",
        phone: phone.trim() || "-",
        city: city.trim() || "-",
        address: address.trim() || "-",
        taxId: taxId.trim() || "-",
        bankName: bankName.trim() || "-",
        bankAccount: bankAccount.trim() || "-",
        status: contact?.status || "active",
        totalTransactions: contact?.totalTransactions ?? 0,
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Initial chatter logs
  const initialChatterLogs = React.useMemo<ChatterLogItem[]>(
    () => [
      {
        id: "log-1",
        type: "note",
        author: "Administrator",
        timestamp: "06/10/2026 09:00",
        content: `Kontak ${name || "baru"} dimuat dalam sistem basis data mitra OperoPOS.`,
      },
    ],
    [name]
  )

  const initialLetter = (name.trim() ? name.trim()[0] : "A").toUpperCase()

  return (
    <div className="space-y-4">
      {/* 1. Header Toolbar & Breadcrumb ala Odoo Form View */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
        {/* Sisi Kiri: Breadcrumbs & Tombol Aksi */}
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="h-8 px-2 text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ArrowLeft className="size-3.5 mr-1" />
            <span>Kontak</span>
          </Button>

          <span className="text-muted-foreground text-xs">/</span>

          <span className="text-xs font-bold text-foreground truncate max-w-[200px] sm:max-w-[300px]">
            {contact ? contact.name : "Baru"}
          </span>

          <div className="h-4 w-px bg-border mx-1" />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onNewContact}
            className="h-8 px-2.5 text-xs font-semibold border-border hover:bg-muted cursor-pointer"
          >
            <Plus className="size-3.5 mr-1" />
            <span>Baru</span>
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isSaving || !name.trim()}
            onClick={handleSave}
            className="h-8 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white min-w-[130px] cursor-pointer flex items-center justify-center transition-all disabled:opacity-70"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <span>{contact ? "Perbarui" : "Simpan"}</span>
            )}
          </Button>
        </div>

        {/* Sisi Kanan: Odoo Smart Buttons Box & Pager */}
        <div className="flex items-center gap-2 flex-wrap self-end sm:self-auto">
          {/* Smart Buttons Group (Disatukan dalam 1 Container Terpadu) */}
          <div className="inline-flex items-stretch rounded-lg border border-border divide-x divide-border bg-card overflow-hidden shadow-xs">
            {/* Smart Button: Peluang */}
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted/40 transition-colors select-none">
              <TrendingUp className="size-3.5 text-muted-foreground" />
              <div>
                <div className="font-bold text-foreground leading-none">{opportunityCount}</div>
                <div className="text-[10px] text-muted-foreground">Peluang</div>
              </div>
            </div>

            {/* Smart Button: Penjualan */}
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted/40 transition-colors select-none">
              <ShoppingCart className="size-3.5 text-muted-foreground" />
              <div>
                <div className="font-bold text-foreground leading-none">{salesCount}</div>
                <div className="text-[10px] text-muted-foreground">Penjualan</div>
              </div>
            </div>

            {/* Smart Button: Ditagih */}
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted/40 transition-colors select-none">
              <Receipt className="size-3.5 text-muted-foreground" />
              <div>
                <div className="font-bold text-foreground leading-none">{formatRupiah(billedAmount)}</div>
                <div className="text-[10px] text-muted-foreground">Ditagih</div>
              </div>
            </div>

            {/* Smart Button: Rekanan */}
            <div className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted/40 transition-colors select-none">
              <Users className="size-3.5 text-muted-foreground" />
              <div>
                <div className="font-bold text-foreground leading-none">{relatedCount}</div>
                <div className="text-[10px] text-muted-foreground">Rekanan</div>
              </div>
            </div>
          </div>

          {/* Pager Record Navigation */}
          {allContacts.length > 0 && (
            <div className="flex items-center gap-1 pl-1 text-xs text-muted-foreground">
              <span>{currentIndex >= 0 ? `${currentIndex + 1} / ${allContacts.length}` : `1 / ${allContacts.length}`}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!hasPrev}
                onClick={handlePrev}
                className="h-7 w-7 p-0 cursor-pointer disabled:opacity-30"
                aria-label="Kontak sebelumnya"
                title="Kontak sebelumnya"
              >
                <ChevronLeft className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!hasNext}
                onClick={handleNext}
                className="h-7 w-7 p-0 cursor-pointer disabled:opacity-30"
                aria-label="Kontak berikutnya"
                title="Kontak berikutnya"
              >
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Main Workspace: Sheet Form (Kiri) & Odoo Chatter (Kanan) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Sheet Kontak (8 Kolom) */}
        <div className="lg:col-span-8 bg-card border border-border rounded-xl p-5 sm:p-6 shadow-xs space-y-6">
          {/* Radio Pilihan Jenis Kontak: Perusahaan vs Individu */}
          <div className="flex items-center gap-4 text-xs font-semibold">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="radio"
                name="isCompany"
                checked={isCompany}
                onChange={() => setIsCompany(true)}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              <Building2 className="size-4 text-muted-foreground" />
              <span>Perusahaan / PBF</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="radio"
                name="isCompany"
                checked={!isCompany}
                onChange={() => setIsCompany(false)}
                className="text-emerald-600 focus:ring-emerald-500"
              />
              <User className="size-4 text-muted-foreground" />
              <span>Individu / Pelanggan</span>
            </label>
          </div>

          {/* Avatar & Judul Nama Utama */}
          <div className="flex items-start gap-4">
            <div className="size-20 rounded-lg border border-border bg-muted/20 flex items-center justify-center text-3xl font-bold font-mono text-muted-foreground select-none shrink-0">
              {initialLetter}
            </div>

            <div className="flex-1 space-y-2">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isCompany ? "Contoh: PT Kimia Farma Apotek" : "Contoh: Bpk. Budi Santoso"}
                className="text-xl sm:text-2xl font-bold font-sans h-12 bg-card border-border"
              />
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <span>Employer / Perusahaan:</span>
                <span className="font-semibold text-foreground">{isCompany ? "Holding Farmasi" : "Apotek Opero Sehat"}</span>
              </div>
            </div>
          </div>

          {/* Grid Informasi Kontak (2 Kolom ala Odoo) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-border/70">
            {/* Kolom Kiri: Alamat & Pajak */}
            <div className="space-y-3.5">
              <div className="text-xs font-bold text-foreground">Alamat & Perpajakan</div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Jalan / Alamat Utama</label>
                <Input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jalan Pemuda No. 88..."
                  className="h-8.5 text-xs bg-card"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Tambahan Nama Jalan</label>
                <Input
                  value={street2}
                  onChange={(e) => setStreet2(e.target.value)}
                  placeholder="Gedung / Kompleks / Blok..."
                  className="h-8.5 text-xs bg-card"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Kota</label>
                  <Input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Jakarta"
                    className="h-8.5 text-xs bg-card"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">Kode Pos</label>
                  <Input
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10110"
                    className="h-8.5 text-xs bg-card"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Provinsi & Wilayah</label>
                <Input
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  placeholder="DKI Jakarta"
                  className="h-8.5 text-xs bg-card"
                />
              </div>

              <div className="space-y-1 pt-1">
                <label className="text-xs font-medium text-foreground">NPWP / Tax ID (TIN)</label>
                <Input
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  placeholder="01.234.567.8-901.000"
                  className="h-8.5 text-xs font-mono bg-card"
                />
              </div>
            </div>

            {/* Kolom Kanan: Detail Posisi & Komunikasi */}
            <div className="space-y-3.5">
              <div className="text-xs font-bold text-foreground">Posisi & Saluran Komunikasi</div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Jabatan Kerja (Job Position)</label>
                <Input
                  value={jobPosition}
                  onChange={(e) => setJobPosition(e.target.value)}
                  placeholder="misal: Direktur Penjualan / Apoteker"
                  className="h-8.5 text-xs bg-card"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Email</label>
                <div className="relative">
                  <Mail className="size-3.5 absolute left-3 top-2.5 text-muted-foreground" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kontak@perusahaan.com"
                    className="h-8.5 text-xs pl-9 bg-card"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Telepon / WhatsApp</label>
                <div className="relative">
                  <Phone className="size-3.5 absolute left-3 top-2.5 text-muted-foreground" />
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812-3456-7890"
                    className="h-8.5 text-xs pl-9 bg-card"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Website</label>
                <div className="relative">
                  <Globe className="size-3.5 absolute left-3 top-2.5 text-muted-foreground" />
                  <Input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://kimiafarma.co.id"
                    className="h-8.5 text-xs pl-9 bg-card"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Peran / Kategori Kontak</label>
                <FormSelect
                  value={role}
                  onValueChange={(val) => setRole(val as any)}
                  options={[
                    { value: "vendor", label: "Pemasok / Distributor (Vendor)" },
                    { value: "customer", label: "Pelanggan Apotek (Customer)" },
                    { value: "both", label: "Pemasok & Pelanggan Sekaligus" },
                  ]}
                  className="h-8.5 text-xs bg-card"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">Label (Tags)</label>
                <Input
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="B2B, VIP, PBF Resmi"
                  className="h-8.5 text-xs bg-card"
                />
              </div>
            </div>
          </div>

          {/* 3. Tab Konten Bawah Odoo (Kontak, Sales & Purchase, Penagihan, Catatan) */}
          <div className="pt-4 border-t border-border">
            <div className="flex items-center gap-6 border-b border-border pb-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab("contacts")}
                className={`cursor-pointer transition-colors pb-1 ${
                  activeTab === "contacts"
                    ? "text-emerald-600 border-b-2 border-emerald-600 font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Kontak & Alamat
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("sales_purchase")}
                className={`cursor-pointer transition-colors pb-1 ${
                  activeTab === "sales_purchase"
                    ? "text-emerald-600 border-b-2 border-emerald-600 font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sales & Purchase
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("invoicing")}
                className={`cursor-pointer transition-colors pb-1 ${
                  activeTab === "invoicing"
                    ? "text-emerald-600 border-b-2 border-emerald-600 font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Penagihan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("notes")}
                className={`cursor-pointer transition-colors pb-1 ${
                  activeTab === "notes"
                    ? "text-emerald-600 border-b-2 border-emerald-600 font-bold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Catatan
              </button>
            </div>

            <div className="pt-4">
              {activeTab === "contacts" && (
                <div className="p-6 border border-dashed border-border rounded-lg text-center space-y-2">
                  <p className="text-xs text-muted-foreground">
                    Belum ada related contact terdaftar untuk mitra {name || "ini"}.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="text-xs font-semibold cursor-pointer border-border hover:bg-muted"
                  >
                    <Plus className="size-3 mr-1" />
                    <span>Tambahkan Related Contacts</span>
                  </Button>
                </div>
              )}

              {activeTab === "sales_purchase" && (
                <div className="space-y-6 text-xs">
                  {/* Ketentuan Pembayaran Standar */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div className="font-bold text-foreground">Penjualan</div>
                      <div className="space-y-1">
                        <label className="text-muted-foreground">Syarat Pembayaran Penjualan</label>
                        <Input value="Pembayaran Segera / Tunai" readOnly className="h-8.5 bg-card text-muted-foreground" />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <div className="font-bold text-foreground">Pembelian</div>
                      <div className="space-y-1">
                        <label className="text-muted-foreground">Syarat Pembayaran Vendor</label>
                        <Input value="Net 30 Hari (Tempo)" readOnly className="h-8.5 bg-card text-muted-foreground" />
                      </div>
                    </div>
                  </div>

                  {/* Tabel Riwayat Pesanan Pembelian (PO) Terkait */}
                  <div className="space-y-3 pt-2 border-t border-border">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-foreground">
                        Riwayat Pesanan Pembelian (PO)
                      </h4>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {contactPOs.length} Dokumen PO
                      </span>
                    </div>

                    {contactPOs.length === 0 ? (
                      <div className="p-6 border border-dashed border-border rounded-lg text-center text-xs text-muted-foreground">
                        Belum ada riwayat pesanan pembelian (PO) terdaftar untuk mitra ini.
                      </div>
                    ) : (
                      <div className="rounded-lg border border-border overflow-hidden bg-card">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="border-b border-border bg-muted/40 text-muted-foreground">
                              <th className="py-2.5 px-3 text-left font-semibold">Nomor PO</th>
                              <th className="py-2.5 px-3 text-left font-semibold">Tanggal</th>
                              <th className="py-2.5 px-3 text-right font-semibold">Total</th>
                              <th className="py-2.5 px-3 text-left font-semibold">Status Barang</th>
                              <th className="py-2.5 px-3 text-left font-semibold">Status Tagihan</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {contactPOs.map((po) => (
                              <tr key={po.id} className="hover:bg-muted/30 transition-colors">
                                <td className="py-2.5 px-3 font-mono font-semibold text-foreground">
                                  {po.orderNumber}
                                </td>
                                <td className="py-2.5 px-3 text-muted-foreground">
                                  {po.orderDate || "-"}
                                </td>
                                <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                                  {formatRupiah(po.totalAmount)}
                                </td>
                                <td className="py-2.5 px-3">
                                  <StatusBadge
                                    variant={
                                      po.receiptStatus === "received"
                                        ? "success"
                                        : po.receiptStatus === "partial"
                                        ? "warning"
                                        : "neutral"
                                    }
                                  >
                                    {po.receiptStatus === "received"
                                      ? "Diterima"
                                      : po.receiptStatus === "partial"
                                      ? "Parsial"
                                      : "Pending"}
                                  </StatusBadge>
                                </td>
                                <td className="py-2.5 px-3">
                                  <StatusBadge
                                    variant={
                                      po.billingStatus === "billed"
                                        ? "success"
                                        : po.billingStatus === "partial"
                                        ? "warning"
                                        : "neutral"
                                    }
                                  >
                                    {po.billingStatus === "billed"
                                      ? "Ditagih"
                                      : po.billingStatus === "partial"
                                      ? "Parsial"
                                      : "Belum Ditagih"}
                                  </StatusBadge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "invoicing" && (
                <div className="space-y-4 text-xs">
                  <div className="font-bold text-foreground">Rekening Bank untuk Penagihan</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-muted-foreground">Nama Bank</label>
                      <Input
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="Contoh: Bank Central Asia (BCA)"
                        className="h-8.5 text-xs bg-card"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-muted-foreground">Nomor Rekening Bank</label>
                      <Input
                        value={bankAccount}
                        onChange={(e) => setBankAccount(e.target.value)}
                        placeholder="Contoh: 829-1029-381"
                        className="h-8.5 text-xs font-mono bg-card"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "notes" && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-foreground">Catatan Internal Apotek</label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Tambahkan catatan internal mengenai persyaratan izin edar, terms diskon tempo, atau kontak person apoteker..."
                    rows={4}
                    className="text-xs bg-card resize-none"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chatter Odoo Samping Kanan (4 Kolom) */}
        <div className="lg:col-span-4 bg-card border border-border rounded-xl p-4 shadow-xs">
          <DocumentChatter
            documentId={contact?.id || "new-contact"}
            documentType="Kontak Mitra"
            initialLogs={initialChatterLogs}
            currentUser="Administrator"
          />
        </div>
      </div>
    </div>
  )
}

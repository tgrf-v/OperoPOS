import * as React from "react"
import {
  Building2,
  ShoppingCart,
  ReceiptText,
  Boxes,
  Truck,
  ShieldCheck,
  CreditCard,
  Mail,
  Save,
  RotateCcw,
  Check,
  Database,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { settingsService, defaultSettings, type PharmacySettings } from "@/services"
import { CompanyTab } from "./CompanyTab"
import { PosTab } from "./PosTab"
import { PaymentMethodsTab } from "./PaymentMethodsTab"
import { ReceiptTab } from "./ReceiptTab"
import { EmailTab } from "./EmailTab"
import { InventoryTab } from "./InventoryTab"
import { PurchasingTab } from "./PurchasingTab"
import { RolesTab } from "./RolesTab"
import { BackupTab } from "./BackupTab"
import { ResponsiveTabs, ActionModal } from "@/components/common"
import { cn } from "@/lib/utils"

type TabKey = "company" | "pos" | "payments" | "receipt" | "email" | "inventory" | "purchasing" | "roles" | "backup"

interface TabOption {
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const tabs: TabOption[] = [
  { key: "company", label: "Profil & Legalitas", icon: Building2 },
  { key: "pos", label: "Kasir & POS", icon: ShoppingCart },
  { key: "payments", label: "Metode Pembayaran", icon: CreditCard },
  { key: "receipt", label: "Struk Thermal", icon: ReceiptText },
  { key: "email", label: "Email (Gmail SMTP)", icon: Mail },
  { key: "inventory", label: "Persediaan & Obat", icon: Boxes },
  { key: "purchasing", label: "Pembelian & Pajak", icon: Truck },
  { key: "roles", label: "Hak Akses & Peran", icon: ShieldCheck },
  { key: "backup", label: "Cadangkan & Pulihkan", icon: Database },
]

export function SettingsModule() {
  const [settings, setSettings] = React.useState<PharmacySettings>(() =>
    settingsService.getSettings()
  )
  const [activeTab, setActiveTab] = React.useState<TabKey>("company")
  const [hasChanges, setHasChanges] = React.useState(false)
  const [saveSuccess, setSaveSuccess] = React.useState(false)
  const [isResetModalOpen, setIsResetModalOpen] = React.useState(false)

  // Tangani perpindahan tab dari modul lain (misal pintasan dari data karyawan)
  React.useEffect(() => {
    const handleSwitchTab = (e: Event) => {
      const customEvent = e as CustomEvent<TabKey>
      if (customEvent.detail) {
        setActiveTab(customEvent.detail)
      }
    }
    window.addEventListener("operopos_switch_settings_tab", handleSwitchTab)
    return () => window.removeEventListener("operopos_switch_settings_tab", handleSwitchTab)
  }, [])

  // Handler update tiap bagian
  const updateCompany = <K extends keyof PharmacySettings["company"]>(
    field: K,
    value: PharmacySettings["company"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      company: { ...prev.company, [field]: value },
      receipt: field === "logoUrl" ? { ...prev.receipt, logoUrl: value as string } : prev.receipt,
    }))
    setHasChanges(true)
    setSaveSuccess(false)
  }

  const updatePos = <K extends keyof PharmacySettings["pos"]>(
    field: K,
    value: PharmacySettings["pos"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      pos: { ...prev.pos, [field]: value },
    }))
    setHasChanges(true)
    setSaveSuccess(false)
  }

  const updateReceipt = <K extends keyof PharmacySettings["receipt"]>(
    field: K,
    value: PharmacySettings["receipt"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      receipt: { ...prev.receipt, [field]: value },
      company: field === "logoUrl" ? { ...prev.company, logoUrl: value as string } : prev.company,
    }))
    setHasChanges(true)
    setSaveSuccess(false)
  }

  const updateEmail = <K extends keyof PharmacySettings["email"]>(
    field: K,
    value: PharmacySettings["email"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      email: { ...prev.email, [field]: value },
    }))
    setHasChanges(true)
    setSaveSuccess(false)
  }

  const updateInventory = <K extends keyof PharmacySettings["inventory"]>(
    field: K,
    value: PharmacySettings["inventory"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      inventory: { ...prev.inventory, [field]: value },
    }))
    setHasChanges(true)
    setSaveSuccess(false)
  }

  const updatePurchasing = <K extends keyof PharmacySettings["purchasing"]>(
    field: K,
    value: PharmacySettings["purchasing"][K]
  ) => {
    setSettings((prev) => ({
      ...prev,
      purchasing: { ...prev.purchasing, [field]: value },
    }))
    setHasChanges(true)
    setSaveSuccess(false)
  }

  const handleSave = () => {
    const success = settingsService.saveSettings(settings)
    if (success) {
      setHasChanges(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }
  }

  const handleConfirmReset = () => {
    setSettings(defaultSettings)
    settingsService.saveSettings(defaultSettings)
    setHasChanges(false)
    setSaveSuccess(true)
    setIsResetModalOpen(false)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Header Bar dengan Aksi Simpan */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-border/70">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground">
            Pengaturan Operasional Apotek
          </h2>
        </div>

        {activeTab !== "roles" && activeTab !== "backup" && (
          <div className="flex items-center gap-2.5">
            {saveSuccess && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-md border border-emerald-200 dark:border-emerald-800">
                <Check className="size-3.5" />
                <span>Pengaturan berhasil disimpan</span>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsResetModalOpen(true)}
              className="text-xs h-9 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="size-3.5 mr-1.5" />
              Reset Default
            </Button>

            <Button
              size="sm"
              onClick={handleSave}
              disabled={!hasChanges && !saveSuccess}
              className={cn(
                "text-xs h-9 transition-colors text-white font-medium cursor-pointer",
                hasChanges
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-slate-700 hover:bg-slate-800 opacity-90"
              )}
            >
              <Save className="size-3.5 mr-1.5" />
              Simpan Perubahan
            </Button>
          </div>
        )}
      </div>

      {/* Navigasi Tab Responsif (Dropdown di Mobile, Horizontal di Desktop) */}
      <ResponsiveTabs
        tabs={tabs.map((t) => ({ id: t.key, label: t.label, icon: t.icon }))}
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab as TabKey)}
      />

      {/* Konten Tab Aktif */}
      <div className="pt-2">
        {activeTab === "company" && (
          <CompanyTab data={settings.company} onChange={updateCompany} />
        )}
        {activeTab === "pos" && <PosTab data={settings.pos} onChange={updatePos} />}
        {activeTab === "payments" && <PaymentMethodsTab />}
        {activeTab === "receipt" && (
          <ReceiptTab
            data={settings.receipt}
            companyName={settings.company.name}
            onChange={updateReceipt}
          />
        )}
        {activeTab === "email" && (
          <EmailTab
            data={settings.email}
            companyEmail={settings.company.email}
            companyName={settings.company.name}
            onChange={updateEmail}
            onSave={handleSave}
          />
        )}
        {activeTab === "inventory" && (
          <InventoryTab data={settings.inventory} onChange={updateInventory} />
        )}
        {activeTab === "purchasing" && (
          <PurchasingTab data={settings.purchasing} onChange={updatePurchasing} />
        )}
        {activeTab === "roles" && <RolesTab />}
        {activeTab === "backup" && <BackupTab />}
      </div>

      {/* Modal Konfirmasi Reset Pengaturan */}
      <ActionModal
        open={isResetModalOpen}
        onOpenChange={setIsResetModalOpen}
        title="Reset Pengaturan ke Standar Awal"
        confirmLabel="Ya, Kembalikan ke Standar"
        cancelLabel="Batal"
        confirmVariant="destructive"
        onConfirm={handleConfirmReset}
      >
        <p className="text-xs text-muted-foreground leading-relaxed">
          Apakah Anda yakin ingin mengembalikan seluruh pengaturan operasional apotek (profil bisnis, aturan kasir POS, metode pembayaran, format struk, persediaan, dan pembelian) ke konfigurasi standar awal sistem?
        </p>
      </ActionModal>
    </div>
  )
}

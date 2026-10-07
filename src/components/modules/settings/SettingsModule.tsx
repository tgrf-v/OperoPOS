import * as React from "react"
import {
  Building2,
  ShoppingCart,
  ReceiptText,
  Boxes,
  Truck,
  ShieldCheck,
  Save,
  RotateCcw,
  Check,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { settingsService, defaultSettings, type PharmacySettings } from "@/services"
import { CompanyTab } from "./CompanyTab"
import { PosTab } from "./PosTab"
import { ReceiptTab } from "./ReceiptTab"
import { InventoryTab } from "./InventoryTab"
import { PurchasingTab } from "./PurchasingTab"
import { RolesTab } from "./RolesTab"
import { cn } from "@/lib/utils"

type TabKey = "company" | "pos" | "receipt" | "inventory" | "purchasing" | "roles"

interface TabOption {
  key: TabKey
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const tabs: TabOption[] = [
  { key: "company", label: "Profil & Legalitas", icon: Building2 },
  { key: "pos", label: "Kasir & POS", icon: ShoppingCart },
  { key: "receipt", label: "Struk Thermal", icon: ReceiptText },
  { key: "inventory", label: "Persediaan & Obat", icon: Boxes },
  { key: "purchasing", label: "Pembelian & Pajak", icon: Truck },
  { key: "roles", label: "Hak Akses & Peran", icon: ShieldCheck },
]

export function SettingsModule() {
  const [settings, setSettings] = React.useState<PharmacySettings>(() =>
    settingsService.getSettings()
  )
  const [activeTab, setActiveTab] = React.useState<TabKey>("company")
  const [hasChanges, setHasChanges] = React.useState(false)
  const [saveSuccess, setSaveSuccess] = React.useState(false)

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

  const handleReset = () => {
    if (window.confirm("Kembalikan seluruh pengaturan ke standar awal apotek?")) {
      setSettings(defaultSettings)
      settingsService.saveSettings(defaultSettings)
      setHasChanges(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }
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

        {activeTab !== "roles" && (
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
              onClick={handleReset}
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

      {/* Navigasi Tab Horizontal Bersih */}
      <div className="flex items-center gap-1.5 border-b border-border overflow-x-auto pb-px">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-t-md transition-colors border-b-2 whitespace-nowrap",
                isActive
                  ? "border-emerald-600 text-foreground bg-card font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-muted/40"
              )}
            >
              <Icon className={cn("size-4", isActive ? "text-emerald-600" : "text-muted-foreground")} />
              <span>{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Konten Tab Aktif */}
      <div className="pt-1">
        {activeTab === "company" && (
          <CompanyTab data={settings.company} onChange={updateCompany} />
        )}
        {activeTab === "pos" && <PosTab data={settings.pos} onChange={updatePos} />}
        {activeTab === "receipt" && (
          <ReceiptTab
            data={settings.receipt}
            companyName={settings.company.name}
            onChange={updateReceipt}
          />
        )}
        {activeTab === "inventory" && (
          <InventoryTab data={settings.inventory} onChange={updateInventory} />
        )}
        {activeTab === "purchasing" && (
          <PurchasingTab data={settings.purchasing} onChange={updatePurchasing} />
        )}
        {activeTab === "roles" && <RolesTab />}
      </div>
    </div>
  )
}

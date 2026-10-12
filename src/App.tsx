import * as React from "react"
import { SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppSidebar, type PageId } from "@/components/layout/AppSidebar"
import { AppHeader } from "@/components/layout/AppHeader"
import { AuthProvider, useAuth } from "@/contexts/AuthContext"
import {
  DashboardModule,
  PosModule,
  ProductsModule,
  ContactsModule,
  PurchasingModule,
  InventoryModule,
  InvoicingModule,
  ReportsModule,
  EmployeesModule,
  SettingsModule,
  DesignSystemModule,
  LoginPage,
} from "@/components/modules"
import {
  posService,
  productsService,
  contactsService,
  employeesService,
  purchasesService,
  invoicingService,
  inventoryService,
  rolesService,
} from "@/services"

function AppContent() {
  const { user, isAuthenticated, canAccessPage } = useAuth()

  const [activePage, setActivePage] = React.useState<PageId>(() => {
    const hash = window.location.hash.replace("#", "") as PageId
    const saved = localStorage.getItem("operopos_active_page") as PageId | null
    const validPages: PageId[] = [
      "dashboard",
      "pos",
      "products",
      "contacts",
      "purchasing",
      "inventory",
      "invoicing",
      "reports",
      "employees",
      "settings",
      "design-system",
    ]
    if (validPages.includes(hash)) {
      localStorage.setItem("operopos_active_page", hash)
      return hash
    }
    if (saved && validPages.includes(saved)) {
      window.location.hash = saved
      return saved
    }
    return "dashboard"
  })

  // Sinkronisasi hash dan localStorage saat navigasi
  const handleSelectPage = React.useCallback((page: PageId) => {
    setActivePage(page)
    window.location.hash = page
    localStorage.setItem("operopos_active_page", page)
  }, [])

  // Auto-redirect jika halaman yang dipilih tidak boleh diakses oleh peranan user
  React.useEffect(() => {
    if (user && !canAccessPage(activePage)) {
      const fallbackPage = rolesService.getRoleDefaultPage(user.role) || "pos"
      setActivePage(fallbackPage)
      window.location.hash = fallbackPage
    }
  }, [user, activePage, canAccessPage])

  // Tangani navigasi via hashchange (misal link pintasan ke #settings)
  React.useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "") as PageId
      const validPages: PageId[] = [
        "dashboard",
        "pos",
        "products",
        "contacts",
        "purchasing",
        "inventory",
        "invoicing",
        "reports",
        "employees",
        "settings",
        "design-system",
      ]
      if (validPages.includes(hash) && canAccessPage(hash)) {
        setActivePage(hash)
        localStorage.setItem("operopos_active_page", hash)
      }
    }

    window.addEventListener("hashchange", handleHashChange)
    return () => window.removeEventListener("hashchange", handleHashChange)
  }, [canAccessPage])

  // Expose untuk automated browser testing
  React.useEffect(() => {
    ;(window as unknown as { __setActivePage?: (p: PageId) => void }).__setActivePage = setActivePage
  }, [setActivePage])

  // Prefetch cache awal di background agar navigasi instan (0ms) saat login
  React.useEffect(() => {
    if (isAuthenticated) {
      posService.getRegisters()
      productsService.getProducts()
      contactsService.getContacts()
      employeesService.getEmployees()
      purchasesService.getPurchaseOrders()
      invoicingService.getInvoices()
      inventoryService.getStockReceipts()
    }
  }, [isAuthenticated])

  // Jika belum login, tampilkan layar login bersih
  if (!isAuthenticated) {
    return <LoginPage />
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="min-h-screen w-full flex bg-background text-foreground font-sans">
        {/* Collapsible shadcn Sidebar dengan filter RBAC */}
        <AppSidebar
          activePage={activePage}
          onSelectPage={handleSelectPage}
        />

        {/* Main Content Viewport */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <AppHeader
            activePage={activePage}
            onSelectPage={handleSelectPage}
          />

          <main className="flex-1 overflow-y-scroll [scrollbar-gutter:stable] p-4 sm:p-6 lg:p-8 bg-slate-100/70 dark:bg-muted/10">
            <div
              key={activePage}
              className="max-w-7xl mx-auto w-full animate-in fade-in-0 duration-200 ease-out"
            >
              {activePage === "dashboard" && (
                <DashboardModule onNavigate={setActivePage} />
              )}
              {activePage === "pos" && <PosModule />}
              {activePage === "products" && <ProductsModule />}
              {activePage === "contacts" && <ContactsModule />}
              {activePage === "purchasing" && <PurchasingModule />}
              {activePage === "inventory" && <InventoryModule />}
              {activePage === "invoicing" && <InvoicingModule />}
              {activePage === "reports" && <ReportsModule onNavigate={setActivePage} />}
              {activePage === "employees" && <EmployeesModule />}
              {activePage === "settings" && <SettingsModule />}
              {activePage === "design-system" && <DesignSystemModule />}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}

export function App() {
  return (
    <TooltipProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </TooltipProvider>
  )
}

export default App

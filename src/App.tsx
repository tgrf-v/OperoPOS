import * as React from "react"
import { SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppSidebar, type PageId } from "@/components/layout/AppSidebar"
import { AppHeader } from "@/components/layout/AppHeader"
import {
  DashboardModule,
  PosModule,
  ProductsModule,
  ContactsModule,
  PurchasingModule,
  InventoryModule,
  InvoicingModule,
  EmployeesModule,
  SettingsModule,
  DesignSystemModule,
} from "@/components/modules"
import {
  posService,
  productsService,
  contactsService,
  employeesService,
  purchasesService,
  invoicingService,
  inventoryService,
} from "@/services"

export function App() {
  const [activePage, setActivePage] = React.useState<PageId>(() => {
    const hash = window.location.hash.replace("#", "") as PageId
    const validPages: PageId[] = [
      "dashboard",
      "pos",
      "products",
      "contacts",
      "purchasing",
      "inventory",
      "invoicing",
      "employees",
      "settings",
      "design-system",
    ]
    return validPages.includes(hash) ? hash : "dashboard"
  })

  // Sinkronisasi hash saat navigasi
  const handleSelectPage = React.useCallback((page: PageId) => {
    setActivePage(page)
    window.location.hash = page
  }, [])

  // Expose untuk automated browser testing
  React.useEffect(() => {
    (window as unknown as { __setActivePage?: (p: PageId) => void }).__setActivePage = setActivePage
  }, [setActivePage])

  // Prefetch cache awal di background agar navigasi sidebar instan (0ms)
  React.useEffect(() => {
    posService.getRegisters()
    productsService.getProducts()
    contactsService.getContacts()
    employeesService.getEmployees()
    purchasesService.getPurchaseOrders()
    invoicingService.getInvoices()
    inventoryService.getStockReceipts()
  }, [])

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={true}>
        <div className="min-h-screen w-full flex bg-background text-foreground font-sans">
          {/* Collapsible shadcn Sidebar */}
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

            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-100/70 dark:bg-muted/10">
              <div className="max-w-7xl mx-auto w-full">
                {activePage === "dashboard" && (
                  <DashboardModule onNavigate={setActivePage} />
                )}
                {activePage === "pos" && <PosModule />}
                {activePage === "products" && <ProductsModule />}
                {activePage === "contacts" && <ContactsModule />}
                {activePage === "purchasing" && <PurchasingModule />}
                {activePage === "inventory" && <InventoryModule />}
                {activePage === "invoicing" && <InvoicingModule />}
                {activePage === "employees" && <EmployeesModule />}
                {activePage === "settings" && <SettingsModule />}
                {activePage === "design-system" && <DesignSystemModule />}
              </div>
            </main>
          </div>
        </div>
      </SidebarProvider>
    </TooltipProvider>
  )
}

export default App

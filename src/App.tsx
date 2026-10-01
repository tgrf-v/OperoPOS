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
  DesignSystemModule,
} from "@/components/modules"

export function App() {
  const [activePage, setActivePage] = React.useState<PageId>("dashboard")

  return (
    <TooltipProvider>
      <SidebarProvider defaultOpen={true}>
        <div className="min-h-screen w-full flex bg-background text-foreground font-sans">
          {/* Collapsible shadcn Sidebar */}
          <AppSidebar
            activePage={activePage}
            onSelectPage={setActivePage}
          />

          {/* Main Content Viewport */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <AppHeader
              activePage={activePage}
              onOpenPos={() => setActivePage("pos")}
            />

            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-muted/10">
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

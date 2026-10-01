import { Search, Database, Settings, Bell, Pill } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
      <div className="flex h-14 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-md border border-border bg-foreground text-background">
            <Pill className="size-5" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-tight text-foreground">
              PosApotek
            </div>
            <div className="text-xs text-muted-foreground">
              Design System & Business Suite
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center max-w-sm w-full mx-6">
          <div className="relative w-full">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Cari fitur, komponen, atau modul..."
              className="pl-8 h-9 text-xs bg-muted/40 border-border"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-muted/40 text-xs font-mono text-muted-foreground">
            <Database className="size-3.5 text-foreground" />
            <span>Supabase Ready</span>
          </div>

          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Bell className="size-4" />
          </Button>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <Settings className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}

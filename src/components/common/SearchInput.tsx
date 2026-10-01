import * as React from "react"
import { Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface SearchInputProps
  extends Omit<React.ComponentProps<"input">, "size"> {
  onClear?: () => void
  containerClassName?: string
}

export function SearchInput({
  placeholder = "Cari data...",
  value,
  onChange,
  onClear,
  containerClassName,
  className,
  ...props
}: SearchInputProps) {
  const hasValue = Boolean(value && String(value).length > 0)

  return (
    <div className={cn("relative w-full", containerClassName)}>
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
      <Input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(
          "pl-8 h-9 text-xs bg-background border-border text-foreground",
          hasValue && onClear && "pr-8",
          className
        )}
        {...props}
      />
      {hasValue && onClear && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClear}
          className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
          <span className="sr-only">Hapus pencarian</span>
        </Button>
      )}
    </div>
  )
}

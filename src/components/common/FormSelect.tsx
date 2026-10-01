import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

export interface FormSelectOption {
  value: string
  label: string
}

export interface FormSelectProps {
  value: string
  onValueChange: (value: string) => void
  options: FormSelectOption[]
  placeholder?: string
  className?: string
  disabled?: boolean
}

/**
 * Reusable stylized dropdown selector adhering to shadcn UI & Monochromatic system.
 * Eliminates native HTML <select> elements across all application modules.
 */
export function FormSelect({
  value,
  onValueChange,
  options,
  placeholder = "Pilih opsi...",
  className,
  disabled = false,
}: FormSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(val) => {
        if (typeof val === "string") {
          onValueChange(val)
        }
      }}
      disabled={disabled}
    >
      <SelectTrigger className={cn("w-full h-9 text-xs bg-background border-input", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className="text-xs">
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

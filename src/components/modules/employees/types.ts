import type { Employee } from "@/data/mockData"

export interface EmployeePermissions {
  canVoidTransaction: boolean
  canGiveDiscount: boolean
  canOpenCashDrawer: boolean
}

export interface ExtendedEmployee extends Employee {
  photo?: string
  straSipa?: string
  joinDate?: string
  shiftType?: "pagi" | "siang" | "malam" | "fleksibel"
  address?: string
  emergencyContact?: string
  permissions?: EmployeePermissions
}

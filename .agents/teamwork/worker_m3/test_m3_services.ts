// Test M3 services in Node/TSX environment
import { settingsService, defaultSettings } from "../../../src/services/settingsService"
import { rolesService, defaultAppRoles, SYSTEM_MODULES } from "../../../src/services/rolesService"

console.log("=== Checking Default Settings ===")
const settings = settingsService.getSettings()
console.log("Pharmacy Name:", settings.company.name)
console.log("SIA:", settings.company.licenseNumberSIA)
console.log("SIPA:", settings.company.pharmacistSIPA)
console.log("Cash Rounding Unit:", settings.pos.cashRoundingUnit)
console.log("Cash Rounding Method:", settings.pos.cashRoundingMethod)
console.log("Cash Closing Action:", settings.pos.cashClosingAction)
console.log("PO Approval Required:", settings.purchasing.poApprovalRequired)
console.log("PO Approval Limit:", settings.purchasing.poApprovalLimit)
console.log("Allow Excel Import/Export:", settings.company.allowExcelImportExport)

console.log("\n=== Checking Payment Channels ===")
const paymentChannels = settingsService.getPaymentChannels()
console.log("Total Channels:", paymentChannels.length)
paymentChannels.forEach((c) => {
  console.log(`- [${c.id}] ${c.name} (${c.type}): active=${c.isActive}, isDefault=${c.isSystemDefault}`)
})

console.log("\n=== Checking System Roles & Modules ===")
console.log("Total System Modules:", SYSTEM_MODULES.length)
const roles = rolesService.getRoles()
console.log("Total Roles:", roles.length)
roles.forEach((r) => {
  console.log(`- [${r.id}] ${r.name}: allowedPages=${r.allowedPages.length}, default=${r.defaultPage}, isSystem=${r.isSystem}`)
})

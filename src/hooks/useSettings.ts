import { useSyncExternalStore } from "react"
import {
  settingsService,
  type PharmacySettings,
  type PaymentChannel,
} from "@/services/settingsService"

export function useSettings(): PharmacySettings {
  return useSyncExternalStore(
    settingsService.subscribe,
    settingsService.getSettings
  )
}

export function usePaymentChannels(): PaymentChannel[] {
  return useSyncExternalStore(
    settingsService.subscribePaymentChannels,
    settingsService.getPaymentChannels
  )
}

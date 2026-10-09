/**
 * Utilitas pengecekan apakah tanggal berada dalam rentang periode filter tertentu.
 */
export function isDateInPeriod(dateStr?: string | null, period: string = "90d"): boolean {
  if (!dateStr) return false
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return false

  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  switch (period) {
    case "today":
      return date >= startOfDay
    case "7d": {
      const past = new Date(startOfDay)
      past.setDate(past.getDate() - 7)
      return date >= past
    }
    case "14d": {
      const past = new Date(startOfDay)
      past.setDate(past.getDate() - 14)
      return date >= past
    }
    case "30d": {
      const past = new Date(startOfDay)
      past.setDate(past.getDate() - 30)
      return date >= past
    }
    case "90d": {
      const past = new Date(startOfDay)
      past.setDate(past.getDate() - 90)
      return date >= past
    }
    case "180d": {
      const past = new Date(startOfDay)
      past.setDate(past.getDate() - 180)
      return date >= past
    }
    case "year": {
      const startOfYear = new Date(now.getFullYear(), 0, 1)
      return date >= startOfYear
    }
    default:
      return true
  }
}

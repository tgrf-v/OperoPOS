// Helper fungsi konversi angka nominal rupiah ke terbilang Bahasa Indonesia
const BILANGAN = [
  "",
  "Satu",
  "Dua",
  "Tiga",
  "Empat",
  "Lima",
  "Enam",
  "Tujuh",
  "Delapan",
  "Sembilan",
  "Sepuluh",
  "Sebelas",
]

function terbilangAngka(angka: number): string {
  angka = Math.floor(Math.abs(angka))
  if (angka === 0) return ""

  if (angka < 12) {
    return BILANGAN[angka]
  }
  if (angka < 20) {
    return `${terbilangAngka(angka - 10)} Belas`
  }
  if (angka < 100) {
    const sisa = angka % 10
    return `${terbilangAngka(Math.floor(angka / 10))} Puluh${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  if (angka < 200) {
    const sisa = angka - 100
    return `Seratus${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  if (angka < 1000) {
    const sisa = angka % 100
    return `${terbilangAngka(Math.floor(angka / 100))} Ratus${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  if (angka < 2000) {
    const sisa = angka - 1000
    return `Seribu${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  if (angka < 1000000) {
    const sisa = angka % 1000
    return `${terbilangAngka(Math.floor(angka / 1000))} Ribu${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  if (angka < 1000000000) {
    const sisa = angka % 1000000
    return `${terbilangAngka(Math.floor(angka / 1000000))} Juta${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  if (angka < 1000000000000) {
    const sisa = angka % 1000000000
    return `${terbilangAngka(Math.floor(angka / 1000000000))} Miliar${sisa > 0 ? ` ${terbilangAngka(sisa)}` : ""}`
  }
  return `${terbilangAngka(Math.floor(angka / 1000000000000))} Triliun`
}

export function terbilang(nominal: number): string {
  if (nominal === 0) return "Nol Rupiah"
  const teks = terbilangAngka(nominal).trim()
  return `${teks} Rupiah`
}

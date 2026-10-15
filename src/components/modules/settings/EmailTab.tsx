import * as React from "react"
import {
  Mail,
  Send,
  Eye,
  EyeOff,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ShieldCheck,
  RefreshCw,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { emailService } from "@/services/emailService"
import type { PharmacySettings } from "@/services"

interface EmailTabProps {
  data: PharmacySettings["email"]
  companyEmail?: string
  companyName?: string
  onChange: <K extends keyof PharmacySettings["email"]>(
    field: K,
    value: PharmacySettings["email"][K]
  ) => void
  onSave?: () => void
}

export function EmailTab({ data, companyEmail, companyName, onChange, onSave }: EmailTabProps) {
  const [showPassword, setShowPassword] = React.useState(false)
  const [testEmailTarget, setTestEmailTarget] = React.useState("")
  const [isTesting, setIsTesting] = React.useState(false)
  const [testResult, setTestResult] = React.useState<{
    success: boolean
    message: string
  } | null>(null)

  const isConfigured = Boolean(data.senderEmail && data.gmailAppPassword)

  const handleTestEmail = async () => {
    const target = testEmailTarget.trim()
    if (!target) {
      setTestResult({
        success: false,
        message: "Masukkan alamat email penerima untuk pengujian.",
      })
      return
    }

    // Simpan pengaturan sementara jika ada callback onSave
    if (onSave) onSave()

    setIsTesting(true)
    setTestResult(null)

    try {
      const res = await emailService.testEmailConnection(target)
      setTestResult({
        success: res.success,
        message: res.message,
      })
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message || "Terjadi kesalahan koneksi saat pengujian.",
      })
    } finally {
      setIsTesting(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Kolom Kiri: Form Konfigurasi & Uji Coba (7 Kolom) */}
      <div className="lg:col-span-7 space-y-6">
        {/* Status Koneksi Banner */}
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 transition-colors ${
            isConfigured && data.enabled
              ? "bg-card border-emerald-600/30 text-emerald-950 dark:text-emerald-200"
              : "bg-card border-border text-foreground"
          }`}
        >
          {isConfigured && data.enabled ? (
            <ShieldCheck className="size-5 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="size-5 text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <h4 className="text-xs font-bold uppercase tracking-wider">
              {isConfigured && data.enabled
                ? "Integrasi Gmail SMTP Aktif"
                : "Gmail SMTP Belum Lengkap"}
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isConfigured && data.enabled
                ? `Struk pembelian kasir dapat dikirimkan langsung dari alamat resmi apotek (${data.senderEmail}). Kuota pengiriman gratis hingga 500 email per hari.`
                : "Lengkapi alamat Gmail apotek dan Sandi Aplikasi di bawah agar kasir dapat mengirimkan struk digital ke email pelanggan."}
            </p>
          </div>
        </div>

        {/* Card Formulir Akun Gmail */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Mail className="size-4 text-emerald-600" />
              Akun Pengirim Gmail (SMTP)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Switch Aktifkan Pengiriman Email */}
            <div className="flex items-center justify-between py-2 border-b border-border/50">
              <div className="space-y-0.5 pr-4">
                <label className="text-sm font-medium text-foreground">
                  Aktifkan Pengiriman Struk Email
                </label>
                <p className="text-xs text-muted-foreground">
                  Memunculkan opsi pengiriman struk email digital pada modal kasir setelah transaksi selesai.
                </p>
              </div>
              <Switch
                checked={data.enabled}
                onCheckedChange={(val) => onChange("enabled", val)}
              />
            </div>

            {/* Input Alamat Gmail */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground flex items-center justify-between">
                <span>Alamat Gmail Apotek</span>
                <span className="text-[11px] text-muted-foreground">Wajib akun @gmail.com</span>
              </label>
              <Input
                type="email"
                value={data.senderEmail}
                onChange={(e) => onChange("senderEmail", e.target.value)}
                placeholder={companyEmail || "contoh: apotek.sentosa@gmail.com"}
                className="bg-card border-border"
              />
              <p className="text-[11px] text-muted-foreground">
                Email ini akan tampil sebagai pengirim resmi saat pelanggan menerima struk belanja.
              </p>
            </div>

            {/* Input Nama Pengirim */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Nama Pengirim (Header Email)
              </label>
              <Input
                type="text"
                value={data.senderName}
                onChange={(e) => onChange("senderName", e.target.value)}
                placeholder={companyName || "APOTEK SEHAT SENTOSA"}
                className="bg-card border-border"
              />
            </div>

            {/* Input Sandi Aplikasi (App Password) */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <KeyRound className="size-3.5 text-muted-foreground" />
                  Sandi Aplikasi Gmail (16 Karakter)
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">Google App Password</span>
              </label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  value={data.gmailAppPassword}
                  onChange={(e) => onChange("gmailAppPassword", e.target.value)}
                  placeholder="abcd efgh ijkl mnop"
                  className="bg-card border-border pr-10 font-mono tracking-wider"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer p-1"
                  title={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                  aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>
              <p className="text-[11px] text-muted-foreground">
                Bukan password login akun Google biasa. Dibuat sekali melalui menu keamanan akun Google (lihat panduan di sebelah kanan).
              </p>
            </div>

            {/* Switch Kirim Otomatis jika data email tersedia */}
            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <div className="space-y-0.5 pr-4">
                <label className="text-sm font-medium text-foreground">
                  Otomatis Kirim ke Member Pelanggan
                </label>
                <p className="text-xs text-muted-foreground">
                  Jika pelanggan member yang bertransaksi memiliki data email, struk otomatis dikirimkan ke email mereka.
                </p>
              </div>
              <Switch
                checked={data.autoEmailReceipt}
                onCheckedChange={(val) => onChange("autoEmailReceipt", val)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Card Pengujian Koneksi (Test Send) */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Send className="size-4 text-emerald-600" />
              Uji Coba Pengiriman Email
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Kirimkan email uji coba ke alamat Anda sendiri untuk memverifikasi bahwa akun Gmail dan Sandi Aplikasi sudah terhubung dengan benar.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <Input
                type="email"
                value={testEmailTarget}
                onChange={(e) => setTestEmailTarget(e.target.value)}
                placeholder="Masukkan email penerima uji coba..."
                className="bg-card border-border flex-1"
              />
              <Button
                type="button"
                onClick={handleTestEmail}
                disabled={isTesting || !data.senderEmail || !data.gmailAppPassword}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs px-4 h-9 cursor-pointer shadow-xs shrink-0"
              >
                {isTesting ? (
                  <>
                    <RefreshCw className="size-3.5 mr-1.5 animate-spin" />
                    <span>Mengirim...</span>
                  </>
                ) : (
                  <>
                    <Send className="size-3.5 mr-1.5" />
                    <span>Kirim Email Uji Coba</span>
                  </>
                )}
              </Button>
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                  testResult.success
                    ? "bg-emerald-500/10 border-emerald-600/30 text-emerald-800 dark:text-emerald-300"
                    : "bg-rose-500/10 border-rose-600/30 text-rose-800 dark:text-rose-300"
                }`}
              >
                {testResult.success ? (
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="size-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <span className="font-semibold block">
                    {testResult.success ? "Pengujian Berhasil" : "Pengujian Gagal"}
                  </span>
                  <span>{testResult.message}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Kolom Kanan: Panduan Ringkas untuk Orang Awam (5 Kolom) */}
      <div className="lg:col-span-5 space-y-6">
        <Card className="border-border bg-card">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-semibold flex items-center justify-between">
              <span>Panduan Mendapatkan Sandi Aplikasi</span>
              <a
                href="https://myaccount.google.com/apppasswords"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-emerald-600 hover:text-emerald-700 hover:underline flex items-center gap-1 font-normal"
              >
                <span>Buka Google</span>
                <ExternalLink className="size-3" />
              </a>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Google mewajibkan penggunaan <strong>Sandi Aplikasi (16 huruf)</strong> agar sistem kasir dapat mengirim email secara aman tanpa memerlukan kata sandi utama akun Google Anda.
            </p>

            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <span className="size-6 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  1
                </span>
                <div className="space-y-0.5">
                  <h5 className="text-xs font-semibold text-foreground">
                    Buka Keamanan Akun Google
                  </h5>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Kunjungi tautan{" "}
                    <a
                      href="https://myaccount.google.com/security"
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      myaccount.google.com/security
                      <ExternalLink className="size-2.5" />
                    </a>{" "}
                    menggunakan browser tempat akun Google apotek Anda sedang aktif.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="size-6 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  2
                </span>
                <div className="space-y-0.5">
                  <h5 className="text-xs font-semibold text-foreground">
                    Pastikan Verifikasi 2 Langkah Aktif
                  </h5>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Menu Sandi Aplikasi hanya muncul jika fitur Verifikasi 2 Langkah (2-Step Verification) pada akun Google Anda sudah diaktifkan.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="size-6 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  3
                </span>
                <div className="space-y-0.5">
                  <h5 className="text-xs font-semibold text-foreground">
                    Buat Sandi Aplikasi Baru
                  </h5>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Masuk ke menu{" "}
                    <a
                      href="https://myaccount.google.com/apppasswords"
                      target="_blank"
                      rel="noreferrer"
                      className="text-emerald-600 hover:underline"
                    >
                      Sandi Aplikasi (App Passwords)
                    </a>
                    , beri nama aplikasi misalnya <strong>OperoPOS</strong>, lalu klik <strong>Buat</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="size-6 rounded-full bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  4
                </span>
                <div className="space-y-0.5">
                  <h5 className="text-xs font-semibold text-foreground">
                    Salin 16 Karakter Sandi
                  </h5>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Google akan menampilkan kotak berisi 16 huruf acak (contoh: <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded font-mono text-[10px]">abcd efgh ijkl mnop</code>). Salin dan tempelkan ke kolom Sandi Aplikasi di sebelah kiri.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-border/60 text-[11px] text-muted-foreground space-y-1">
              <span className="font-semibold text-foreground block">
                Catatan Keamanan & Kuota:
              </span>
              <ul className="list-disc list-inside space-y-0.5 pl-0.5">
                <li>Sandi aplikasi tersimpan aman di sistem apotek Anda.</li>
                <li>Kuota pengiriman gratis adalah 500 email setiap harinya.</li>
                <li>Pengaturan ini hanya perlu diisi satu kali saja.</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

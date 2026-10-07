import { Receipt } from "lucide-react"
import type { PaymentMethodType } from "./types"

interface PosTransactionMotionGraphicProps {
  total: number
  orderNumber: string
  customerName: string
  paymentMethod: PaymentMethodType | string
  changeDue?: number
}

/**
 * Komponen Motion Graphic Transaksi Kasir Apotek (React Pure Code Motion Graphic).
 * Menggambarkan:
 * - Mesin kasir / terminal pintar apotek yang muncul dengan efek spring bounce.
 * - Laci kasir terbuka dan koin/uang meluncur masuk secara dinamis.
 * - Kertas struk bergulir keluar dari printer mesin kasir.
 * - Centang sukses dinamis menggambar dirinya sendiri (SVG path stroke-draw).
 * - Partikel perayaan transaksi lunas.
 */
export function PosTransactionMotionGraphic({
  total,
  orderNumber,
  customerName,
  paymentMethod,
  changeDue = 0,
}: PosTransactionMotionGraphicProps) {
  return (
    <div className="py-6 px-4 flex flex-col items-center justify-center text-center space-y-4 select-none">
      <style>{`
        @keyframes op-register-pop {
          0% { transform: scale(0.65) translateY(24px); opacity: 0; }
          65% { transform: scale(1.04) translateY(-3px); opacity: 1; }
          85% { transform: scale(0.98) translateY(1px); opacity: 1; }
          100% { transform: scale(1) translateY(0); opacity: 1; }
        }
        @keyframes op-drawer-slide {
          0%, 25% { transform: translateY(0); }
          50% { transform: translateY(14px); }
          100% { transform: translateY(14px); }
        }
        @keyframes op-receipt-feed {
          0%, 30% { transform: translateY(22px) scaleY(0.2); opacity: 0; }
          55% { transform: translateY(-16px) scaleY(1.05); opacity: 1; }
          75% { transform: translateY(-10px) scaleY(0.98); opacity: 1; }
          100% { transform: translateY(-12px) scaleY(1); opacity: 1; }
        }
        @keyframes op-coin-leap {
          0%, 30% { transform: translate(-24px, -24px) scale(0); opacity: 0; }
          48% { transform: translate(-8px, -40px) scale(1.2); opacity: 1; }
          65% { transform: translate(4px, -6px) scale(0.9); opacity: 1; }
          80%, 100% { transform: translate(6px, 10px) scale(0); opacity: 0; }
        }
        @keyframes op-card-tap {
          0%, 30% { transform: translate(32px, -28px) rotate(-20deg) scale(0); opacity: 0; }
          50% { transform: translate(14px, -18px) rotate(-8deg) scale(1.05); opacity: 1; }
          65% { transform: translate(16px, -16px) rotate(-6deg) scale(1); opacity: 1; }
          85%, 100% { transform: translate(18px, -12px) rotate(0deg) scale(0); opacity: 0; }
        }
        @keyframes op-badge-bounce {
          0%, 55% { transform: scale(0); opacity: 0; }
          72% { transform: scale(1.22); opacity: 1; }
          86% { transform: scale(0.94); opacity: 1; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes op-check-stroke {
          0%, 60% { stroke-dashoffset: 45; opacity: 0; }
          65% { opacity: 1; }
          90%, 100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes op-spark-burst {
          0%, 58% { transform: scale(0); opacity: 0; }
          75% { transform: scale(1); opacity: 1; }
          100% { transform: scale(0) translate(var(--tx, 0), var(--ty, 0)); opacity: 0; }
        }
        .anim-register { animation: op-register-pop 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-drawer { animation: op-drawer-slide 0.6s 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-receipt { animation: op-receipt-feed 0.65s 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-coin { animation: op-coin-leap 0.7s 0.35s ease-out forwards; }
        .anim-card { animation: op-card-tap 0.7s 0.35s ease-out forwards; }
        .anim-badge { animation: op-badge-bounce 0.5s 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        .anim-check { stroke-dasharray: 45; stroke-dashoffset: 45; animation: op-check-stroke 0.45s 0.65s ease-out forwards; }
        .anim-spark { animation: op-spark-burst 0.5s 0.7s ease-out forwards; }
      `}</style>

      {/* Motion Graphic Canvas (260px x 190px) */}
      <div className="relative w-64 h-48 flex items-center justify-center">
        <svg
          viewBox="0 0 260 190"
          className="w-full h-full overflow-visible"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Efek Bayangan Dasar Meja Kasir */}
          <ellipse cx="130" cy="162" rx="72" ry="10" fill="#0f172a" fillOpacity="0.08" />

          {/* GRUP UTAMA: MESIN KASIR */}
          <g className="anim-register" style={{ transformOrigin: "130px 140px" }}>
            {/* Laci Kasir Bagian Bawah (Drawer) */}
            <g className="anim-drawer" style={{ transformOrigin: "130px 145px" }}>
              <rect x="74" y="132" width="112" height="22" rx="4" fill="#090d16" />
              <rect x="78" y="135" width="104" height="15" rx="3" fill="#1e293b" />
              {/* Pegangan Laci Logam */}
              <rect x="118" y="140" width="24" height="5" rx="2.5" fill="#94a3b8" />
              {/* Slot Sekat Uang di dalam Laci */}
              <line x1="104" y1="135" x2="104" y2="150" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="130" y1="135" x2="130" y2="150" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="156" y1="135" x2="156" y2="150" stroke="#0f172a" strokeWidth="1.5" />
            </g>

            {/* Badan Mesin Kasir / Terminal Kasir */}
            <rect x="80" y="86" width="100" height="52" rx="8" fill="#0f172a" />
            <rect x="84" y="90" width="92" height="44" rx="6" fill="#1e293b" />

            {/* Layar Terminal Kasir */}
            <rect x="94" y="96" width="72" height="24" rx="4" fill="#020617" />
            {/* Teks / Tampilan di Layar Kasir */}
            <rect x="100" y="102" width="28" height="4" rx="2" fill="#059669" />
            <rect x="100" y="110" width="48" height="5" rx="2.5" fill="#10b981" />
            <circle cx="158" cy="108" r="3" fill="#059669" />

            {/* Tombol-tombol Keypad Kasir Mini */}
            <g fill="#334155">
              <rect x="94" y="124" width="12" height="5" rx="1.5" />
              <rect x="110" y="124" width="12" height="5" rx="1.5" />
              <rect x="126" y="124" width="12" height="5" rx="1.5" />
              <rect x="142" y="124" width="24" height="5" rx="1.5" fill="#059669" />
            </g>

            {/* Slot Pengeluaran Struk (Printer Slot) di Atas */}
            <rect x="96" y="82" width="68" height="6" rx="3" fill="#020617" />

            {/* KERTAS STRUK KELUAR BERGULIR DARI MESIN KASIR */}
            <g className="anim-receipt" style={{ transformOrigin: "130px 84px" }}>
              {/* Lembaran Struk Putih */}
              <path
                d="M102 82 L102 36 L107 39 L112 36 L117 39 L122 36 L127 39 L132 36 L137 39 L142 36 L147 39 L152 36 L158 39 L158 82 Z"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="1"
              />
              {/* Garis-Garis Rincian Obat pada Struk */}
              <rect x="108" y="44" width="44" height="3" rx="1.5" fill="#059669" />
              <rect x="108" y="51" width="36" height="2" rx="1" fill="#94a3b8" />
              <rect x="108" y="56" width="30" height="2" rx="1" fill="#94a3b8" />
              <rect x="108" y="61" width="40" height="2" rx="1" fill="#94a3b8" />
              {/* Garis Putus-putus Pemisah Total */}
              <line x1="108" y1="67" x2="152" y2="67" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="2 2" />
              <rect x="108" y="71" width="24" height="3" rx="1.5" fill="#0f172a" />
              <rect x="136" y="71" width="16" height="3" rx="1.5" fill="#059669" />
            </g>
          </g>

          {/* ANIMASI METODE: KOIN EMAS MASUK (TUNAI) ATAU KARTU TAP */}
          {paymentMethod === "cash" ? (
            <g className="anim-coin" style={{ transformOrigin: "130px 120px" }}>
              {/* Koin Emas Utama */}
              <circle cx="116" cy="118" r="9" fill="#f59e0b" stroke="#d97706" strokeWidth="1.5" />
              <circle cx="116" cy="118" r="6.5" fill="#fbbf24" />
              <text
                x="116"
                y="122"
                textAnchor="middle"
                fontSize="8"
                fontWeight="bold"
                fill="#b45309"
                fontFamily="monospace"
              >
                Rp
              </text>
            </g>
          ) : (
            <g className="anim-card" style={{ transformOrigin: "150px 110px" }}>
              {/* Kartu Bank Meluncur ke Terminal */}
              <rect x="146" y="94" width="34" height="22" rx="3" fill="#0284c7" stroke="#0369a1" strokeWidth="1" />
              <rect x="146" y="100" width="34" height="5" fill="#0f172a" />
              <rect x="150" y="108" width="6" height="5" rx="1" fill="#fcd34d" />
            </g>
          )}

          {/* PARTIKEL PERAYAAN SUKSES (SPARKS & BURSTS) */}
          <g className="anim-spark" style={{ "--tx": "-16px", "--ty": "-14px", transformOrigin: "86px 64px" } as any}>
            <polygon points="86,58 88,64 94,64 89,68 91,74 86,70 81,74 83,68 78,64 84,64" fill="#059669" />
          </g>
          <g className="anim-spark" style={{ "--tx": "18px", "--ty": "-16px", transformOrigin: "178px 58px" } as any}>
            <polygon points="178,52 180,58 186,58 181,62 183,68 178,64 173,68 175,62 170,58 176,58" fill="#10b981" />
          </g>
          <g className="anim-spark" style={{ "--tx": "-20px", "--ty": "10px", transformOrigin: "68px 110px" } as any}>
            <circle cx="68" cy="110" r="3" fill="#059669" />
          </g>
          <g className="anim-spark" style={{ "--tx": "22px", "--ty": "12px", transformOrigin: "194px 108px" } as any}>
            <circle cx="194" cy="108" r="3" fill="#10b981" />
          </g>

          {/* BADGE CENTANG EMERALD DINAMIS (POP-IN DENGAN CHECK DRAW) */}
          <g className="anim-badge" style={{ transformOrigin: "130px 114px" }}>
            {/* Lingkaran Luar Bayangan Solid */}
            <circle cx="130" cy="114" r="28" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="130" cy="114" r="23" fill="#059669" />
            {/* Garis Centang yang Digambar Sendiri */}
            <path
              d="M120 114 L127 121 L141 107"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="anim-check"
            />
          </g>
        </svg>
      </div>

      {/* Teks Judul & Status Transaksi */}
      <div className="space-y-1">
        <h3 className="text-xl sm:text-2xl font-bold text-foreground tracking-tight">
          Pembayaran Berhasil!
        </h3>
        <p className="text-xs text-muted-foreground font-mono">
          Pesanan #{orderNumber} • {customerName}
        </p>
      </div>

      {/* Rincian Singkat Pembayaran */}
      <div className="p-3.5 rounded-xl border border-border bg-muted/20 w-full max-w-xs space-y-2 font-mono text-xs shadow-2xs">
        <div className="flex justify-between items-center text-muted-foreground">
          <span>Metode:</span>
          <span className="font-semibold text-foreground">
            {(() => {
              switch (paymentMethod) {
                case "cash":
                  return "Tunai (Cash)"
                case "qris":
                  return "QRIS Apotek"
                case "transfer":
                  return "Transfer BCA"
                case "halodoc":
                  return "Halodoc Merchant"
                case "bu_doctor":
                  return "Bu Doctor"
                case "bu_apotek":
                  return "Bu Apotek"
                default:
                  return paymentMethod
              }
            })()}
          </span>
        </div>
        <div className="flex justify-between items-center text-muted-foreground">
          <span>Total Lunas:</span>
          <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
            Rp {total.toLocaleString("id-ID")}
          </span>
        </div>
        {paymentMethod === "cash" && changeDue > 0 && (
          <div className="flex justify-between items-center text-muted-foreground pt-1.5 border-t border-border/60">
            <span>Kembalian:</span>
            <span className="font-bold text-foreground">
              Rp {changeDue.toLocaleString("id-ID")}
            </span>
          </div>
        )}
      </div>

      {/* Indikator Menyiapkan Struk */}
      <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground animate-pulse pt-0.5">
        <Receipt className="size-4 text-emerald-600 animate-bounce" />
        <span>Menyiapkan struk kasir...</span>
      </div>
    </div>
  )
}

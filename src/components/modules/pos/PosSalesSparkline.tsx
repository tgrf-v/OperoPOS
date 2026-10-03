import * as React from "react"
import type { SalesDataPoint } from "./types"

interface PosSalesSparklineProps {
  data?: SalesDataPoint[]
  status?: "opened" | "closed"
  height?: number
  className?: string
}

export function PosSalesSparkline({
  data = [],
  status = "opened",
  height = 85,
  className = "",
}: PosSalesSparklineProps) {
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null)

  // Pastikan selalu ada minimal 7 titik data
  const points =
    data && data.length >= 2
      ? data
      : [
          { date: "27 Sep", amount: 0 },
          { date: "28 Sep", amount: 0 },
          { date: "29 Sep", amount: 0 },
          { date: "30 Sep", amount: 0 },
          { date: "01 Okt", amount: 0 },
          { date: "02 Okt", amount: 0 },
          { date: "03 Okt", amount: 0 },
        ]

  const width = 400
  const baselineY = 70
  const topY = 12

  const maxVal = Math.max(...points.map((p) => p.amount), 1)
  const minVal = 0

  // Kalkulasi titik koordinat X & Y
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * width
    const ratio = (p.amount - minVal) / (maxVal - minVal)
    const y = baselineY - ratio * (baselineY - topY)
    return { x, y, data: p }
  })

  // Kurva halus Bezier (Spline)
  let pathD = `M ${coords[0].x} ${coords[0].y}`
  for (let i = 0; i < coords.length - 1; i++) {
    const current = coords[i]
    const next = coords[i + 1]
    const cp1x = current.x + (next.x - current.x) * 0.5
    const cp1y = current.y
    const cp2x = current.x + (next.x - current.x) * 0.5
    const cp2y = next.y
    pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`
  }

  // Area Path (Tertutup rapat ke garis baseline y = baselineY)
  const areaD = `${pathD} L ${width} ${baselineY} L 0 ${baselineY} Z`

  const isOpened = status === "opened"
  // Warna solid sesuai panduan (Emerald Green untuk aktif, Slate solid untuk tutup)
  const strokeColor = isOpened ? "#059669" : "#64748b"
  const fillColor = isOpened ? "rgba(5, 150, 105, 0.12)" : "rgba(100, 116, 139, 0.08)"
  const dotColor = isOpened ? "#059669" : "#94a3b8"

  const getTooltipStyle = (index: number): React.CSSProperties => {
    const percent = (coords[index].x / width) * 100
    // Posisikan tooltip di atas area grafik (-36px) sehingga tidak terpotong dan tidak menimpa garis
    if (index === 0) {
      return {
        top: "-36px",
        left: "8px",
      }
    }
    if (index === points.length - 1) {
      return {
        top: "-36px",
        right: "8px",
      }
    }
    return {
      top: "-36px",
      left: `${percent}%`,
      transform: "translateX(-50%)",
    }
  }

  return (
    <div className={`relative w-full overflow-visible select-none ${className}`}>
      {/* Tooltip interaktif saat kasir menyorot grafik */}
      {hoveredIndex !== null && coords[hoveredIndex] && (
        <div
          className="absolute z-20 pointer-events-none bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-[10px] font-mono px-2.5 py-1 rounded-md shadow-md whitespace-nowrap border border-slate-700/50"
          style={getTooltipStyle(hoveredIndex)}
        >
          <div className="text-[10px] text-slate-300 dark:text-slate-600 font-sans leading-none">
            {coords[hoveredIndex].data.date}
          </div>
          <div className="font-bold text-emerald-400 dark:text-emerald-700 mt-0.5 leading-tight">
            Rp {coords[hoveredIndex].data.amount.toLocaleString("id-ID")}
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full block"
        preserveAspectRatio="none"
      >
        {/* Garis Horizontal Baseline */}
        <line
          x1={0}
          y1={baselineY}
          x2={width}
          y2={baselineY}
          stroke="currentColor"
          strokeWidth={1}
          className="text-border/60"
        />

        {/* Titik-titik baseline interval (Gaya Khas Odoo POS) */}
        {coords.map((c, i) => (
          <circle
            key={`dot-${i}`}
            cx={c.x}
            cy={baselineY}
            r={2.5}
            fill={dotColor}
            opacity={0.7}
          />
        ))}

        {/* Solid Area Fill - Murni solid warna dengan opasitas, tanpa gradasi */}
        <path d={areaD} fill={fillColor} />

        {/* Garis Tren Kurva Halus */}
        <path
          d={pathD}
          fill="none"
          stroke={strokeColor}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Hitbox Area Mouse Interaktif */}
        {coords.map((c, i) => (
          <g
            key={`hit-${i}`}
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
            className="cursor-pointer"
          >
            <rect
              x={c.x - width / points.length / 2}
              y={0}
              width={width / points.length}
              height={height}
              fill="transparent"
            />
            {hoveredIndex === i && (
              <>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={4}
                  fill={strokeColor}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                <line
                  x1={c.x}
                  y1={0}
                  x2={c.x}
                  y2={baselineY}
                  stroke={strokeColor}
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  opacity={0.6}
                />
              </>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}

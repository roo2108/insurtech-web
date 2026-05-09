"use client";

interface Props {
  label: string;
  score: number;
  band: "Low" | "Moderate" | "High";
  description: string;
}

const BAND_CONFIG = {
  Low:      { colour: "#22c55e", bg: "bg-green-50",  text: "text-green-700",  ring: "border-green-400"  },
  Moderate: { colour: "#f59e0b", bg: "bg-amber-50",  text: "text-amber-700",  ring: "border-amber-400"  },
  High:     { colour: "#ef4444", bg: "bg-red-50",    text: "text-red-700",    ring: "border-red-400"    },
};

export default function ScoreGauge({ label, score, band, description }: Props) {
  const cfg = BAND_CONFIG[band];

  // SVG arc gauge (semicircle)
  const cx = 80, cy = 80, r = 64;
  const startAngle = 180, endAngle = 0;
  const arcLength = Math.PI * r;
  const fraction = score / 100;
  const strokeDasharray = `${fraction * arcLength} ${arcLength}`;

  // Arc path from left (180°) to right (0°) along top half
  const path = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;

  return (
    <div className={`rounded-2xl border-2 ${cfg.ring} ${cfg.bg} p-6 flex flex-col items-center`}>
      <div className="text-sm font-semibold text-slate-600 mb-1 uppercase tracking-wide">{label}</div>

      <svg width="160" height="90" viewBox="0 0 160 90" className="overflow-visible">
        {/* Track */}
        <path d={path} fill="none" stroke="#e2e8f0" strokeWidth="12" strokeLinecap="round" />
        {/* Fill */}
        <path
          d={path}
          fill="none"
          stroke={cfg.colour}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={0}
          pathLength={arcLength}
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
        {/* Score text */}
        <text x="80" y="76" textAnchor="middle" fontSize="24" fontWeight="bold" fill="#1e293b">
          {Math.round(score)}
        </text>
        <text x="80" y="91" textAnchor="middle" fontSize="10" fill="#64748b">
          / 100
        </text>
      </svg>

      <span className={`mt-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${cfg.bg} ${cfg.text} border border-current`}>
        {band}
      </span>
      <p className="mt-2 text-xs text-slate-500 text-center leading-relaxed">{description}</p>
    </div>
  );
}

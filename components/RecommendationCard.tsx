"use client";
import { useState } from "react";
import { Recommendation } from "@/lib/types";

const PRIORITY_CONFIG = {
  CRITICAL:    { bg: "bg-red-50",    border: "border-red-300",   badge: "bg-red-600 text-white",   label: "Critical",    icon: "🚨" },
  IMPORTANT:   { bg: "bg-amber-50",  border: "border-amber-300", badge: "bg-amber-500 text-white", label: "Important",   icon: "⚠️" },
  RECOMMENDED: { bg: "bg-blue-50",   border: "border-blue-300",  badge: "bg-blue-600 text-white",  label: "Recommended", icon: "💡" },
  OPTIONAL:    { bg: "bg-slate-50",  border: "border-slate-200", badge: "bg-slate-500 text-white", label: "Optional",    icon: "ℹ️" },
};

function fmt(n: number) {
  return n.toLocaleString("en-MU");
}

export default function RecommendationCard({ rec }: { rec: Recommendation }) {
  const [open, setOpen] = useState(false);
  const cfg = PRIORITY_CONFIG[rec.priority];

  return (
    <div className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} overflow-hidden`}>
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{cfg.icon}</span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-slate-800">{rec.label}</h3>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cfg.badge}`}>
                  {cfg.label}
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">{rec.reason}</p>
            </div>
          </div>
        </div>

        {/* Premium estimate */}
        {rec.premium_estimate && (
          <div className="mt-4 bg-white/70 rounded-xl px-4 py-3 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 mb-0.5">Estimated monthly premium</div>
              <div className="font-bold text-slate-800">
                MUR {fmt(rec.premium_estimate.min_mur)} – {fmt(rec.premium_estimate.max_mur)}
                <span className="text-xs font-normal text-slate-400 ml-1">
                  / {rec.premium_estimate.unit}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Expand toggle */}
        {(rec.description || rec.key_benefits?.length) && (
          <button
            onClick={() => setOpen((o) => !o)}
            className="mt-3 text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            {open ? "▲ Hide details" : "▼ Show details"}
          </button>
        )}
      </div>

      {/* Expanded details */}
      {open && (
        <div className="border-t border-slate-200 bg-white/60 px-5 py-4 space-y-4">
          {rec.description && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">About this product</div>
              <p className="text-sm text-slate-700 leading-relaxed">{rec.description}</p>
            </div>
          )}
          {rec.key_benefits && rec.key_benefits.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Key benefits</div>
              <ul className="space-y-1">
                {rec.key_benefits.map((b) => (
                  <li key={b} className="text-sm text-slate-700 flex gap-2">
                    <span className="text-green-500 mt-0.5">✓</span>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {rec.exclusions && rec.exclusions.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Common exclusions</div>
              <ul className="space-y-1">
                {rec.exclusions.map((e) => (
                  <li key={e} className="text-sm text-slate-600 flex gap-2">
                    <span className="text-slate-400 mt-0.5">—</span>
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {rec.providers && rec.providers.length > 0 && (
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Mauritius providers to explore</div>
              <div className="flex flex-wrap gap-2">
                {rec.providers.map((p) => (
                  <span key={p} className="bg-slate-100 text-slate-700 text-xs px-2 py-1 rounded-lg font-medium">
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

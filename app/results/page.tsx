"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AssessmentResult } from "@/lib/types";
import ScoreGauge from "@/components/ScoreGauge";
import SubScoreRadar from "@/components/RadarChart";
import RecommendationCard from "@/components/RecommendationCard";
import Disclaimers from "@/components/Disclaimers";

function fmt(n: number) {
  return n.toLocaleString("en-MU");
}

function AffordabilitySection({ data }: { data: AssessmentResult["affordability"] }) {
  const barPct = Math.min((data.estimated_total_min / data.affordable_budget_mur) * 100, 130);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="font-semibold text-slate-800 mb-1">Affordability Analysis</h3>
      <p className="text-xs text-slate-400 mb-5">Based on 5% of income as a guideline budget</p>

      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="bg-slate-50 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-500 mb-1">Your guideline budget</div>
          <div className="text-lg font-bold text-slate-800">MUR {fmt(data.affordable_budget_mur)}</div>
          <div className="text-xs text-slate-400">/ month (5% of income)</div>
        </div>
        <div className="bg-slate-50 rounded-xl p-4 text-center">
          <div className="text-xs text-slate-500 mb-1">Estimated premiums range</div>
          <div className="text-lg font-bold text-slate-800">
            MUR {fmt(data.estimated_total_min)} – {fmt(data.estimated_total_max)}
          </div>
          <div className="text-xs text-slate-400">/ month (CRITICAL + IMPORTANT)</div>
        </div>
        <div className={`rounded-xl p-4 text-center ${data.is_affordable ? "bg-green-50" : "bg-amber-50"}`}>
          <div className="text-xs text-slate-500 mb-1">Assessment</div>
          <div className={`text-lg font-bold ${data.is_affordable ? "text-green-700" : "text-amber-700"}`}>
            {data.is_affordable ? "✓ Affordable" : "⚠ Stretch"}
          </div>
          <div className="text-xs text-slate-400">
            {data.pct_of_income_min}–{data.pct_of_income_max}% of income
          </div>
        </div>
      </div>

      {/* Budget bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Premium spend vs budget</span>
          <span>{data.pct_of_income_min}–{data.pct_of_income_max}% of income</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${data.is_affordable ? "bg-green-400" : "bg-amber-400"}`}
            style={{ width: `${Math.min(barPct, 100)}%` }}
          />
        </div>
      </div>

      <p className="text-sm text-slate-600 leading-relaxed bg-blue-50 rounded-xl px-4 py-3 border border-blue-100">
        💡 {data.guidance}
      </p>
    </div>
  );
}

function ProtectionGaps({ gaps }: { gaps: string[] }) {
  if (!gaps.length) {
    return (
      <div className="bg-green-50 rounded-2xl border border-green-200 p-6">
        <h3 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
          <span>✅</span> No critical gaps detected
        </h3>
        <p className="text-sm text-green-700">Based on your answers, you have coverage for your main assets and responsibilities.</p>
      </div>
    );
  }

  return (
    <div className="bg-red-50 rounded-2xl border border-red-200 p-6">
      <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
        <span>⛔</span> Your Protection Gaps
      </h3>
      <ul className="space-y-3">
        {gaps.map((gap) => (
          <li key={gap} className="flex gap-3 text-sm text-slate-700 leading-relaxed">
            <span className="text-red-500 text-lg leading-none mt-0.5">!</span>
            {gap}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ScoreExplanations({ explanations }: { explanations: string[] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50 transition-colors"
      >
        <div>
          <span className="font-semibold text-slate-800">What influenced your score?</span>
          <p className="text-xs text-slate-400 mt-0.5">Transparent breakdown of every scoring factor</p>
        </div>
        <span className="text-slate-400 text-xl">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="border-t border-slate-100 px-6 py-4">
          <ul className="space-y-2">
            {explanations.map((exp, i) => (
              <li key={i} className="text-sm text-slate-600 flex gap-2 leading-relaxed">
                <span className="text-blue-400 mt-0.5">•</span>
                {exp}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PremiumTable({ premium_estimates }: { premium_estimates: AssessmentResult["premium_estimates"] }) {
  const labels: Record<string, string> = {
    health:            "Health Insurance",
    life:              "Life Insurance",
    motor:             "Motor Insurance",
    personal_accident: "Personal Accident",
    home:              "Home / Property",
    travel:            "Travel Insurance",
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100">
        <h3 className="font-semibold text-slate-800">All Premium Estimates</h3>
        <p className="text-xs text-slate-400 mt-0.5">Indicative ranges adjusted for your risk band and age</p>
      </div>
      <div className="divide-y divide-slate-100">
        {Object.entries(premium_estimates).map(([id, est]) => (
          <div key={id} className="flex items-center justify-between px-6 py-3">
            <span className="text-sm text-slate-700">{labels[id] ?? id}</span>
            <div className="text-right">
              <span className="text-sm font-semibold text-slate-800">
                MUR {fmt(est.min_mur)} – {fmt(est.max_mur)}
              </span>
              <span className="text-xs text-slate-400 ml-1">/ {est.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main results page ──────────────────────────────────────────────────────

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<AssessmentResult | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("assessmentResult");
    if (!stored) {
      router.replace("/assess");
      return;
    }
    try {
      setResult(JSON.parse(stored));
    } catch {
      router.replace("/assess");
    }
  }, [router]);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-400">Loading your results…</div>
      </div>
    );
  }

  const criticalRecs = result.recommendations.filter((r) => r.priority === "CRITICAL");
  const otherRecs = result.recommendations.filter((r) => r.priority !== "CRITICAL");

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Bipo
          </a>
          <Link
            href="/assess"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            ← Retake assessment
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-8">

        {/* Title */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-2">Your Insurance Risk Assessment</h1>
          <p className="text-slate-500 text-sm">
            Based on your answers, here is your personalised risk and protection profile.
          </p>
        </div>

        {/* Score gauges */}
        <div className="grid sm:grid-cols-2 gap-4">
          <ScoreGauge
            label="Risk Score"
            score={result.risk_score}
            band={result.risk_band}
            description="Probability you'll make an insurance claim. Lower is better."
          />
          <ScoreGauge
            label="Need Score"
            score={result.need_score}
            band={result.need_band}
            description="Financial damage if an uninsured event occurs. Higher means more urgent coverage needed."
          />
        </div>

        {/* Radar chart */}
        <SubScoreRadar sub_scores={result.sub_scores} />

        {/* Protection gaps */}
        <ProtectionGaps gaps={result.protection_gaps} />

        {/* Recommendations – CRITICAL first */}
        {criticalRecs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-slate-800 mb-3">Act Now — Critical Gaps</h2>
            <div className="space-y-4">
              {criticalRecs.map((rec) => (
                <RecommendationCard key={rec.product} rec={rec} />
              ))}
            </div>
          </section>
        )}

        {/* Remaining recommendations */}
        {otherRecs.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-slate-800 mb-3">All Recommendations</h2>
            <div className="space-y-4">
              {otherRecs.map((rec) => (
                <RecommendationCard key={rec.product} rec={rec} />
              ))}
            </div>
          </section>
        )}

        {/* Affordability */}
        <AffordabilitySection data={result.affordability} />

        {/* All premiums table */}
        <PremiumTable premium_estimates={result.premium_estimates} />

        {/* Score explanations */}
        <ScoreExplanations explanations={result.score_explanations} />

        {/* Disclaimers — always shown */}
        <Disclaimers disclaimers={result.disclaimers} />

        {/* Footer CTA */}
        <div className="bg-blue-600 rounded-2xl p-6 text-white text-center">
          <h3 className="font-bold text-lg mb-2">Next step: speak to a licensed insurer</h3>
          <p className="text-blue-100 text-sm mb-4">
            This assessment is educational. To get actual quotes, contact FSC-licensed insurers in Mauritius such as Swan, MUA, SICOM, Jubilee, or LAMCO.
          </p>
          <a
            href="https://www.fscmauritius.org/en/regulation/insurance/licensed-insurers"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-white text-blue-700 font-semibold px-6 py-2 rounded-xl text-sm hover:bg-blue-50 transition-colors"
          >
            View FSC Licensed Insurers →
          </a>
        </div>

        <div className="text-center">
          <Link href="/assess" className="text-sm text-blue-600 hover:underline">
            Retake with different answers
          </Link>
        </div>
      </main>
    </div>
  );
}

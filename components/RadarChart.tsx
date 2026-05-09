"use client";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";

interface Props {
  sub_scores: {
    health_risk: number;
    financial_vulnerability: number;
    lifestyle_risk: number;
    asset_exposure: number;
    geographic_risk: number;
  };
}

export default function SubScoreRadar({ sub_scores }: Props) {
  const data = [
    { subject: "Health Risk",       value: sub_scores.health_risk,           fullMark: 100 },
    { subject: "Financial",         value: sub_scores.financial_vulnerability, fullMark: 100 },
    { subject: "Lifestyle",         value: sub_scores.lifestyle_risk,         fullMark: 100 },
    { subject: "Asset Exposure",    value: sub_scores.asset_exposure,         fullMark: 100 },
    { subject: "Geographic",        value: sub_scores.geographic_risk,        fullMark: 100 },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h3 className="font-semibold text-slate-800 mb-1">Risk Sub-Scores</h3>
      <p className="text-xs text-slate-400 mb-4">Breakdown of what drives your risk score</p>
      <ResponsiveContainer width="100%" height={260}>
        <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
          <PolarGrid stroke="#e2e8f0" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#475569" }} />
          <Radar
            name="Your Score"
            dataKey="value"
            stroke="#3b82f6"
            fill="#3b82f6"
            fillOpacity={0.25}
            strokeWidth={2}
          />
          <Tooltip
            formatter={(v: number) => [`${Math.round(v)}`, "Score"]}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }}
          />
        </RadarChart>
      </ResponsiveContainer>
      {/* Legend table */}
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        {data.map((d) => (
          <div key={d.subject} className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-1.5">
            <span className="text-slate-600">{d.subject}</span>
            <span className="font-bold text-blue-700">{Math.round(d.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

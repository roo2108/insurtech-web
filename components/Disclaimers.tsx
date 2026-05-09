interface Props {
  disclaimers: {
    general: string;
    premium: string;
    medical: string;
    data: string;
  };
}

export default function Disclaimers({ disclaimers }: Props) {
  const items = [
    { icon: "📋", label: "Educational", text: disclaimers.general },
    { icon: "💰", label: "Premiums",    text: disclaimers.premium },
    { icon: "🏥", label: "Medical",     text: disclaimers.medical },
    { icon: "🔒", label: "Privacy",     text: disclaimers.data },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
      <h3 className="font-semibold text-slate-700 text-sm mb-4 flex items-center gap-2">
        <span>⚖️</span> Important Disclaimers
      </h3>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.label} className="flex gap-3 text-xs text-slate-600 leading-relaxed">
            <span className="shrink-0 mt-0.5">{item.icon}</span>
            <div>
              <span className="font-semibold text-slate-700">{item.label}: </span>
              {item.text}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

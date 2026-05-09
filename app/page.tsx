"use client";
import Link from "next/link";

const features = [
  {
    icon: "🛡️",
    title: "Risk Score",
    desc: "Understand how likely you are to make a claim - based on actuarial data, not guesswork.",
  },
  {
    icon: "💡",
    title: "Need Score",
    desc: "Find out how financially damaging an uninsured event would be for you and your family.",
  },
  {
    icon: "📊",
    title: "Product Recommendations",
    desc: "Prioritised advice on which insurance products matter most for your situation.",
  },
  {
    icon: "💰",
    title: "Premium Estimates",
    desc: "Indicative monthly cost ranges in MUR - so you can budget before speaking to an insurer.",
  },
  {
    icon: "🔍",
    title: "Protection Gaps",
    desc: "See exactly what you're missing and why it matters for your lifestyle.",
  },
  {
    icon: "📖",
    title: "Transparent Scoring",
    desc: "Every point in your score is explained. No black boxes, no hidden logic.",
  },
];

const steps = [
  { n: "1", label: "About You", desc: "Age, family status, dependents" },
  { n: "2", label: "Finances", desc: "Income, debt, savings buffer" },
  { n: "3", label: "Lifestyle", desc: "Health indicators, lifestyle habits" },
  { n: "4", label: "Assets", desc: "Vehicle, property, business" },
  { n: "5", label: "Location", desc: "Where you live + existing cover" },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Nav */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          <span className="text-2xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Bipo
          </span>
          <Link
            href="/assess"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Start Assessment
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-700 via-blue-600 to-teal-500 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-block bg-white/20 text-white text-xs font-medium px-3 py-1 rounded-full mb-6 backdrop-blur-sm">
            Free · Private · No sign-up required
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6 leading-tight">
            Do you have the right<br className="hidden sm:inline" /> insurance for your life?
          </h1>
          <p className="text-blue-100 text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Bipo helps Mauritians understand their insurance risk profile and protection gaps
            in 5 minutes. Free, educational, and completely private.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/assess"
              className="bg-white text-blue-700 font-semibold px-8 py-4 rounded-xl text-lg hover:bg-blue-50 transition-colors shadow-lg"
            >
              Get my free assessment →
            </Link>
          </div>
          <p className="text-blue-200 text-sm mt-6">
            Takes less than 5 minutes · No personal data stored · Not financial advice
          </p>
        </div>
      </section>

      {/* What you'll get */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">What you'll discover</h2>
            <p className="text-slate-500 text-lg">
              A personalised, evidence-based picture of your insurance needs.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-semibold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">5 simple steps</h2>
            <p className="text-slate-500 text-lg">One question at a time — no walls of forms.</p>
          </div>
          <div className="relative flex flex-col sm:flex-row gap-6 sm:gap-0 justify-between">
            {/* Connecting line – desktop only, sits behind the step circles */}
            <div className="hidden sm:block absolute top-5 left-[10%] right-[10%] h-0.5 bg-blue-200" />
            {steps.map((s) => (
              <div key={s.n} className="relative flex sm:flex-col items-center gap-4 sm:gap-3 flex-1 sm:items-center">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0 z-10">
                  {s.n}
                </div>
                <div className="sm:text-center">
                  <div className="font-semibold text-slate-700 text-sm">{s.label}</div>
                  <div className="text-slate-400 text-xs mt-1">{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why trust us */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-slate-800 mb-3">Built for Mauritius</h2>
          </div>
          <div className="grid sm:grid-cols-2 gap-8">
            {[
              {
                title: "Actuarially grounded",
                body: "Scores are built on published Society of Actuaries tables, WHO epidemiological data, and FSC Mauritius insurance statistics — not arbitrary rules.",
              },
              {
                title: "Mauritius-specific context",
                body: "Income benchmarks in MUR, cyclone and flood exposure by zone, local insurer names (Swan, MUA, SICOM, LAMCO, Jubilee), and Mauritius Road Traffic Act compliance.",
              },
              {
                title: "Transparent scoring",
                body: "Every point added to your score is explained with its actuarial source. You can see exactly what drives your risk and need profile.",
              },
              {
                title: "Completely private",
                body: "No account, no email, no data shared with insurers. Your answers are used only to generate your personalised assessment — nothing more.",
              },
            ].map((item) => (
              <div key={item.title} className="flex gap-4">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                <div>
                  <h3 className="font-semibold text-slate-800 mb-1">{item.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{item.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-blue-600 text-white">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to understand your risk?</h2>
          <p className="text-blue-100 text-lg mb-8">
            Free, private, and takes about 5 minutes. No sign-up required.
          </p>
          <Link
            href="/assess"
            className="bg-white text-blue-700 font-semibold px-8 py-4 rounded-xl text-lg hover:bg-blue-50 transition-colors inline-block"
          >
            Start my free assessment →
          </Link>
        </div>
      </section>

      {/* Disclaimer footer */}
      <footer className="bg-slate-800 text-slate-400 py-8 px-4">
        <div className="max-w-4xl mx-auto text-center text-xs leading-relaxed space-y-2">
          <p>
            <strong className="text-slate-300">Important:</strong> Bipo provides informational insurance insights only and does not constitute financial, actuarial, underwriting, or legal advice. We are not an insurer and do not sell insurance products.
          </p>
          <p>
            Premium estimates are indicative only and may differ significantly from official insurer quotations. This platform does not diagnose or assess medical conditions.
          </p>
          <p className="mt-4 text-slate-500">
            © {new Date().getFullYear()} Bipo · Regulated information only · Refer to FSC Mauritius for licensed insurers
          </p>
        </div>
      </footer>
    </div>
  );
}

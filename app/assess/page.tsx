"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QUESTIONNAIRE_STEPS, QuestionField, FollowUpField } from "@/lib/questionnaire";

type Answers = Record<string, string | number | boolean | string[]>;

// ── Renders a single field (select, boolean, number, multi_select) ─────────

function SelectField({
  field,
  value,
  onChange,
}: {
  field: QuestionField | FollowUpField;
  value: string | number | boolean | undefined;
  onChange: (v: string | number | boolean) => void;
}) {
  return (
    <div className="grid gap-2 mt-2">
      {field.options?.map((opt) => {
        const selected = value === opt.value || String(value) === String(opt.value);
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => onChange(opt.value as string | number | boolean)}
            className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
              selected
                ? "border-blue-500 bg-blue-50 text-blue-800"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40"
            }`}
          >
            <span className={`w-4 h-4 rounded-full border-2 inline-block mr-3 align-middle transition-colors ${selected ? "border-blue-500 bg-blue-500" : "border-slate-300"}`} />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function MultiSelectField({
  field,
  value,
  onChange,
}: {
  field: QuestionField;
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (val: string) => {
    if (val === "none") {
      onChange(value.includes("none") ? [] : ["none"]);
      return;
    }
    const without_none = value.filter((v) => v !== "none");
    if (without_none.includes(val)) {
      onChange(without_none.filter((v) => v !== val));
    } else {
      onChange([...without_none, val]);
    }
  };

  return (
    <div className="grid gap-2 mt-2">
      {field.options?.map((opt) => {
        const selected = value.includes(String(opt.value));
        return (
          <button
            key={String(opt.value)}
            type="button"
            onClick={() => toggle(String(opt.value))}
            className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
              selected
                ? "border-blue-500 bg-blue-50 text-blue-800"
                : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40"
            }`}
          >
            <span
              className={`w-4 h-4 rounded border-2 inline-block mr-3 align-middle transition-colors ${
                selected ? "border-blue-500 bg-blue-500" : "border-slate-300"
              }`}
            />
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function NumberField({
  field,
  value,
  onChange,
}: {
  field: QuestionField;
  value: string | number | undefined;
  onChange: (v: number) => void;
}) {
  return (
    <input
      type="number"
      min={field.min}
      max={field.max}
      placeholder={field.placeholder}
      value={value ?? ""}
      onChange={(e) => onChange(Number(e.target.value))}
      className="mt-2 w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none text-slate-800 text-sm"
    />
  );
}

function FieldRenderer({
  field,
  answers,
  onChange,
}: {
  field: QuestionField | FollowUpField;
  answers: Answers;
  onChange: (id: string, v: string | number | boolean | string[]) => void;
}) {
  const val = answers[field.id];

  return (
    <div className="mb-6">
      <label className="block text-slate-800 font-medium text-sm sm:text-base mb-1">
        {field.label}
      </label>
      {"hint" in field && field.hint && (
        <p className="text-xs text-slate-400 mb-2">{field.hint}</p>
      )}
      {field.type === "multi_select" ? (
        <MultiSelectField
          field={field as QuestionField}
          value={(val as string[]) ?? []}
          onChange={(v) => onChange(field.id, v)}
        />
      ) : field.type === "number" ? (
        <NumberField
          field={field as QuestionField}
          value={val as number | undefined}
          onChange={(v) => onChange(field.id, v)}
        />
      ) : (
        <SelectField
          field={field}
          value={val as string | number | boolean | undefined}
          onChange={(v) => onChange(field.id, v)}
        />
      )}
    </div>
  );
}

// ── Build the visible fields for a step (including conditional follow-ups) ─

function getVisibleFields(
  stepFields: QuestionField[],
  answers: Answers
): (QuestionField | FollowUpField)[] {
  const visible: (QuestionField | FollowUpField)[] = [];

  for (const field of stepFields) {
    // Check if field itself is conditionally shown
    if (field.condition) {
      const condMatch = field.condition.match(/^(\w+)\s*==\s*(.+)$/);
      if (condMatch) {
        const [, key, rawVal] = condMatch;
        const expected = rawVal === "true" ? true : rawVal === "false" ? false : rawVal.replace(/['"]/g, "");
        if (answers[key] !== expected) continue;
      }
    }

    visible.push(field);

    // Single follow_up (e.g., vehicle value when owns_vehicle = true)
    if (field.follow_up && answers[field.id] === field.follow_up.condition) {
      visible.push(field.follow_up.field);
    }

    // Multiple follow_ups (e.g., driving experience + accident after drives_regularly)
    if (field.follow_ups && answers[field.id] === true) {
      for (const fu of field.follow_ups) {
        visible.push(fu.field);
      }
    }
  }

  return visible;
}

// ── Check if all required fields in the current step are answered ──────────

function isStepComplete(visibleFields: (QuestionField | FollowUpField)[], answers: Answers): boolean {
  for (const f of visibleFields) {
    const val = answers[f.id];
    if (f.type === "multi_select") {
      // multi_select is always optional (user can have no coverage)
      continue;
    }
    if (val === undefined || val === null || val === "") return false;
  }
  return true;
}

// ── Main questionnaire component ───────────────────────────────────────────

export default function AssessPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const step = QUESTIONNAIRE_STEPS[currentStep];
  const totalSteps = QUESTIONNAIRE_STEPS.length;
  const progress = ((currentStep + 1) / (totalSteps + 1)) * 100;

  const visibleFields = getVisibleFields(step.fields, answers);
  const canProceed = isStepComplete(visibleFields, answers);

  function setAnswer(id: string, val: string | number | boolean | string[]) {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  }

  async function handleNext() {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      await submit();
    }
  }

  function handleBack() {
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      // Flatten answers — maps_to aliases are already the engine field names
      const payload: Record<string, unknown> = { ...answers };

      // existing_insurance_flags is stored under "existing_insurance" in answers
      // but we stored it already under the maps_to value in setAnswer
      const res = await fetch("/api/assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Assessment failed");
      const result = await res.json();

      // Store result in sessionStorage for the results page
      sessionStorage.setItem("assessmentResult", JSON.stringify(result));
      router.push("/results");
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <a href="/" className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
            Bipo
          </a>
          <span className="text-xs text-slate-400">Step {currentStep + 1} of {totalSteps}</span>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-slate-100">
          <div
            className="h-full bg-blue-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      {/* Step content */}
      <main className="flex-1 flex items-start justify-center px-4 py-10">
        <div className="w-full max-w-xl">
          {/* Step indicator chips */}
          <div className="flex gap-1.5 mb-8">
            {QUESTIONNAIRE_STEPS.map((s, i) => (
              <div
                key={s.step}
                className={`h-1.5 flex-1 rounded-full transition-colors ${
                  i < currentStep
                    ? "bg-blue-500"
                    : i === currentStep
                    ? "bg-blue-400"
                    : "bg-slate-200"
                }`}
              />
            ))}
          </div>

          {/* Step header */}
          <div className="mb-8">
            <div className="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">
              Step {step.step} of {totalSteps}
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">{step.title}</h1>
            <p className="text-slate-500 text-sm">{step.subtitle}</p>
            {step.disclaimer && (
              <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-700 flex gap-2">
                <span>⚠️</span>
                <span>{step.disclaimer}</span>
              </div>
            )}
          </div>

          {/* Fields */}
          <div>
            {visibleFields.map((field) => (
              <FieldRenderer
                key={field.id}
                field={field}
                answers={answers}
                onChange={setAnswer}
              />
            ))}
          </div>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Navigation */}
          <div className="mt-8 flex gap-3">
            {currentStep > 0 && (
              <button
                onClick={handleBack}
                className="px-6 py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-100 transition-colors"
              >
                ← Back
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={!canProceed || loading}
              className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
                canProceed && !loading
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              {loading
                ? "Calculating your assessment…"
                : currentStep < totalSteps - 1
                ? "Continue →"
                : "Get my results →"}
            </button>
          </div>

          {/* Privacy note */}
          <p className="text-center text-xs text-slate-400 mt-6">
            🔒 Your answers are not stored or shared with insurers.
          </p>
        </div>
      </main>
    </div>
  );
}

import { UserProfile, AssessmentResult, Recommendation, PremiumEstimate } from "./types";
import { MAURITIUS_PRODUCTS, affordabilityAnalysis } from "./products";

// ── Weight tables (mirrors risk_model.py exactly) ──────────────────────────

const AGE_RISK: [number, number, number, string][] = [
  [18, 25,  8,  "Young drivers; elevated accident frequency [CAS motor tables]"],
  [26, 35,  3,  "Moderate; baseline adult risk"],
  [36, 45,  5,  "Rising chronic disease onset probability [WHO]"],
  [46, 55, 12,  "Significant increase in morbidity/mortality [SOA]"],
  [56, 65, 18,  "High morbidity band; life insurance premiums spike [SOA]"],
  [66, 99, 25,  "Highest mortality/morbidity band [SOA]"],
];

const SMOKING_RISK: Record<string, number> = { true: 18, false: 0 };
const ALCOHOL_RISK: Record<string, number> = { none: 0, occasional: 2, regular: 8, heavy: 16 };
const EXERCISE_RISK: Record<string, number> = { none: 10, light: 5, moderate: 0, regular: -3 };
const BMI_RISK: Record<string, number> = { underweight: 5, normal: 0, overweight: 6, obese: 14 };
const EMPLOYMENT_RISK: Record<string, number> = {
  employed: 0, self_employed: 5, gig: 10, unemployed: 15, student: 3, retired: 5,
};
const GEOGRAPHIC_RISK: Record<string, number> = {
  coastal: 10, central: 5, north: 7, south: 4, rural: 3,
};
const DEPENDENTS_NEED: Record<number, number> = { 0: 0, 1: 12, 2: 20, 3: 26, 4: 30 };

const PREMIUM_BANDS: Record<string, Record<string, { min: number; max: number; unit: string }>> = {
  health: {
    Low:      { min: 700,  max: 1200, unit: "month" },
    Moderate: { min: 1200, max: 2000, unit: "month" },
    High:     { min: 2000, max: 3500, unit: "month" },
  },
  life: {
    Low:      { min: 400,  max: 900,  unit: "month" },
    Moderate: { min: 900,  max: 1800, unit: "month" },
    High:     { min: 1800, max: 4000, unit: "month" },
  },
  motor: {
    Low:      { min: 800,  max: 1200, unit: "month" },
    Moderate: { min: 1200, max: 1800, unit: "month" },
    High:     { min: 1800, max: 3000, unit: "month" },
  },
  personal_accident: {
    Low:      { min: 150, max: 350,  unit: "month" },
    Moderate: { min: 350, max: 600,  unit: "month" },
    High:     { min: 600, max: 1000, unit: "month" },
  },
  home: {
    Low:      { min: 300,  max: 600,  unit: "month" },
    Moderate: { min: 600,  max: 1200, unit: "month" },
    High:     { min: 1200, max: 2500, unit: "month" },
  },
  travel: {
    Low:      { min: 80,  max: 150, unit: "trip" },
    Moderate: { min: 150, max: 300, unit: "trip" },
    High:     { min: 300, max: 600, unit: "trip" },
  },
};

function agePoints(age: number): [number, string] {
  for (const [lo, hi, pts, note] of AGE_RISK) {
    if (age >= lo && age <= hi) return [pts, note];
  }
  return [0, "Age out of range"];
}

function band(score: number): "Low" | "Moderate" | "High" {
  if (score <= 33) return "Low";
  if (score <= 66) return "Moderate";
  return "High";
}

function clamp(v: number, lo = 0, hi = 100) {
  return Math.max(lo, Math.min(hi, v));
}

function norm(val: number, ceiling: number): number {
  if (ceiling <= 0) return 0;
  return Math.min(val / ceiling, 1.0) * 100;
}

function healthReason(p: UserProfile, financialSub: number): string {
  if (p.has_chronic_condition)
    return "You indicated a chronic health condition. Private health insurance ensures faster specialist access.";
  if (p.age > 50)
    return "After 50, healthcare costs rise significantly. Health insurance protects against large unexpected bills.";
  if (financialSub > 40)
    return "Your financial buffer is limited. One hospitalisation could cause serious financial hardship.";
  return "Health insurance is the most impactful protection for most Mauritians.";
}

function estimatePremiums(p: UserProfile, riskBand: "Low" | "Moderate" | "High"): Record<string, PremiumEstimate> {
  let age_mult = 0.85;
  if (p.age > 55) age_mult = 1.4;
  else if (p.age > 45) age_mult = 1.2;
  else if (p.age > 35) age_mult = 1.0;

  const estimates: Record<string, PremiumEstimate> = {};
  for (const [product, bands] of Object.entries(PREMIUM_BANDS)) {
    const base = bands[riskBand];
    const lo = Math.round((base.min * age_mult) / 100) * 100;
    const hi = Math.round((base.max * age_mult) / 100) * 100;
    estimates[product] = {
      min_mur: lo,
      max_mur: hi,
      unit: base.unit,
      disclaimer: "Indicative only. Actual premium depends on insurer, underwriting, and policy details.",
    };
  }
  return estimates;
}

function buildRecommendations(
  p: UserProfile,
  needScore: number,
  riskScore: number,
  financialSub: number
): Recommendation[] {
  const recs: Recommendation[] = [];

  if (!p.has_health_insurance) {
    const priority =
      p.has_chronic_condition || p.age > 50 || needScore > 60
        ? "CRITICAL"
        : !p.has_health_insurance && riskScore > 30
        ? "IMPORTANT"
        : "RECOMMENDED";
    recs.push({
      product: "health",
      label: "Health Insurance",
      priority,
      reason: healthReason(p, financialSub),
    });
  }

  if (p.dependents > 0 && !p.has_life_insurance) {
    const priority =
      p.dependents >= 3 ? "CRITICAL" : p.dependents >= 1 ? "IMPORTANT" : "RECOMMENDED";
    recs.push({
      product: "life",
      label: "Life Insurance",
      priority,
      reason: `You have ${p.dependents} dependent(s). Life insurance replaces your income if the worst happens.`,
    });
  }

  if (p.owns_vehicle && !p.has_motor_insurance) {
    recs.push({
      product: "motor",
      label: "Motor Insurance",
      priority: "CRITICAL",
      reason:
        "Motor insurance is legally compulsory in Mauritius (Road Traffic Act). You may also face significant out-of-pocket repair costs.",
    });
  }

  if (!p.has_personal_accident) {
    const priority =
      p.employment_type === "gig" || p.employment_type === "self_employed" || riskScore > 45
        ? "IMPORTANT"
        : "RECOMMENDED";
    recs.push({
      product: "personal_accident",
      label: "Personal Accident Insurance",
      priority,
      reason:
        "Covers loss of income and medical costs from accidents – especially important if you have no employer sick-pay.",
    });
  }

  if (p.owns_property && !p.has_home_insurance) {
    const priority =
      p.geographic_zone === "coastal" || p.lives_in_flood_prone_area ? "CRITICAL" : "IMPORTANT";
    recs.push({
      product: "home",
      label: "Home / Property Insurance",
      priority,
      reason: "Protects your property against cyclone, fire, and flooding – all relevant risks in Mauritius.",
    });
  }

  recs.push({
    product: "travel",
    label: "Travel Insurance",
    priority: "OPTIONAL",
    reason: "Covers medical evacuation and trip disruption when travelling abroad.",
  });

  const order: Record<string, number> = { CRITICAL: 0, IMPORTANT: 1, RECOMMENDED: 2, OPTIONAL: 3 };
  recs.sort((a, b) => (order[a.priority] ?? 4) - (order[b.priority] ?? 4));
  return recs;
}

function findGaps(p: UserProfile): string[] {
  const gaps: string[] = [];
  if (!p.has_health_insurance)
    gaps.push("No health insurance – medical bills could be catastrophic.");
  if (p.dependents > 0 && !p.has_life_insurance)
    gaps.push(`No life insurance – ${p.dependents} dependent(s) would lose your income.`);
  if (p.owns_vehicle && !p.has_motor_insurance)
    gaps.push("No motor insurance – legally required and financially risky.");
  if (p.owns_property && !p.has_home_insurance)
    gaps.push("No home insurance – cyclone/flood damage could be ruinous.");
  if (p.emergency_savings_months < 1)
    gaps.push("Critical savings gap – even minor emergencies could cause debt spiral.");
  return gaps;
}

export function assessUser(formData: Record<string, unknown>): AssessmentResult {
  const flags = (formData.existing_insurance_flags as string[]) ?? [];

  const p: UserProfile = {
    age:                            Number(formData.age ?? 30),
    gender:                         String(formData.gender ?? "unspecified"),
    marital_status:                 String(formData.marital_status ?? "single"),
    dependents:                     Number(formData.dependents ?? 0),
    monthly_income_mur:             Number(formData.monthly_income_mur ?? 43500),
    employment_type:                String(formData.employment_type ?? "employed"),
    years_employed:                 Number(formData.years_employed ?? 3),
    debt_to_income_ratio:           Number(formData.debt_to_income_ratio ?? 0.20),
    emergency_savings_months:       Number(formData.emergency_savings_months ?? 2),
    smoker:                         formData.smoker === true || formData.smoker === "true",
    alcohol_frequency:              String(formData.alcohol_frequency ?? "none"),
    exercise_frequency:             String(formData.exercise_frequency ?? "moderate"),
    drives_regularly:               formData.drives_regularly === true || formData.drives_regularly === "true",
    driving_years_experience:       Number(formData.driving_years_experience ?? 0),
    had_accident_last_3y:           formData.had_accident_last_3y === true || formData.had_accident_last_3y === "true",
    bmi_category:                   String(formData.bmi_category ?? "normal"),
    has_chronic_condition:          formData.has_chronic_condition === true || formData.has_chronic_condition === "true",
    had_hospitalisation_last_2y:    formData.had_hospitalisation_last_2y === true || formData.had_hospitalisation_last_2y === "true",
    family_critical_illness_history: formData.family_critical_illness_history === true || formData.family_critical_illness_history === "true",
    owns_vehicle:                   formData.owns_vehicle === true || formData.owns_vehicle === "true",
    vehicle_value_mur:              Number(formData.vehicle_value_mur ?? 0),
    owns_property:                  formData.owns_property === true || formData.owns_property === "true",
    property_value_mur:             Number(formData.property_value_mur ?? 0),
    owns_business:                  formData.owns_business === true || formData.owns_business === "true",
    geographic_zone:                String(formData.geographic_zone ?? "central"),
    lives_in_flood_prone_area:      formData.lives_in_flood_prone_area === true || formData.lives_in_flood_prone_area === "true",
    has_health_insurance:           flags.includes("has_health_insurance"),
    has_life_insurance:             flags.includes("has_life_insurance"),
    has_motor_insurance:            flags.includes("has_motor_insurance"),
    has_home_insurance:             flags.includes("has_home_insurance"),
    has_personal_accident:          flags.includes("has_personal_accident"),
  };

  const explanations: string[] = [];

  // ── 1. Health sub-score ───────────────────────────────────────────────────
  let health_pts = 0;

  const [age_pts, age_note] = agePoints(p.age);
  health_pts += age_pts;
  explanations.push(`Age ${p.age}: +${Math.round(age_pts)} pts (${age_note})`);

  const s_pts = SMOKING_RISK[String(p.smoker)] ?? 0;
  if (s_pts) { health_pts += s_pts; explanations.push(`Smoker: +${s_pts} pts (OR 2.1 for claims, PubMed)`); }

  const bmi_pts = BMI_RISK[p.bmi_category] ?? 0;
  if (bmi_pts) { health_pts += bmi_pts; explanations.push(`BMI ${p.bmi_category}: +${bmi_pts} pts (SOA Build Study)`); }

  if (p.has_chronic_condition) { health_pts += 15; explanations.push("Chronic condition: +15 pts (elevated claim propensity)"); }
  if (p.had_hospitalisation_last_2y) { health_pts += 8; explanations.push("Hospitalisation in last 2 years: +8 pts"); }
  if (p.family_critical_illness_history) { health_pts += 6; explanations.push("Family history of critical illness: +6 pts (genetic risk loading)"); }

  const alc_pts = ALCOHOL_RISK[p.alcohol_frequency] ?? 0;
  if (alc_pts) { health_pts += alc_pts; explanations.push(`Alcohol (${p.alcohol_frequency}): +${alc_pts} pts (WHO morbidity data)`); }

  const ex_pts = EXERCISE_RISK[p.exercise_frequency] ?? 0;
  if (ex_pts !== 0) {
    health_pts += ex_pts;
    explanations.push(`Exercise (${p.exercise_frequency}): ${ex_pts > 0 ? "+" : ""}${ex_pts} pts (WHO activity data)`);
  }

  const health_risk_sub = clamp(health_pts);

  // ── 2. Financial vulnerability sub-score ─────────────────────────────────
  let fin_pts = 0;

  if (p.debt_to_income_ratio > 0.50) { fin_pts += 18; explanations.push(`DTI ratio ${Math.round(p.debt_to_income_ratio * 100)}%: +18 pts (critical stress >50%)`); }
  else if (p.debt_to_income_ratio > 0.35) { fin_pts += 12; explanations.push(`DTI ratio ${Math.round(p.debt_to_income_ratio * 100)}%: +12 pts (elevated stress 35–50%)`); }
  else if (p.debt_to_income_ratio > 0.20) { fin_pts += 6; explanations.push(`DTI ratio ${Math.round(p.debt_to_income_ratio * 100)}%: +6 pts (moderate stress 20–35%)`); }

  if (p.emergency_savings_months < 1) { fin_pts += 15; explanations.push("Emergency savings <1 month: +15 pts (highly exposed to income shock)"); }
  else if (p.emergency_savings_months < 3) { fin_pts += 8; explanations.push("Emergency savings 1–3 months: +8 pts (moderate exposure)"); }

  const emp_pts = EMPLOYMENT_RISK[p.employment_type] ?? 0;
  if (emp_pts) { fin_pts += emp_pts; explanations.push(`Employment (${p.employment_type}): +${emp_pts} pts`); }

  const mu_median = 42000;
  if (p.monthly_income_mur < mu_median * 0.50) { fin_pts += 10; explanations.push("Income <50% of MU median: +10 pts"); }
  else if (p.monthly_income_mur < mu_median * 0.75) { fin_pts += 5; explanations.push("Income 50–75% of MU median: +5 pts"); }

  const financial_vulnerability_sub = clamp(fin_pts);

  // ── 3. Lifestyle sub-score ────────────────────────────────────────────────
  let life_pts = 0;

  if (p.drives_regularly) {
    life_pts += 5; explanations.push("Regular driver: +5 pts");
    if (p.driving_years_experience < 3) { life_pts += 8; explanations.push("Inexperienced driver (<3 yrs): +8 pts [CAS motor frequency tables]"); }
    if (p.had_accident_last_3y) { life_pts += 12; explanations.push("Accident in last 3 years: +12 pts (strong claims predictor [CAS])"); }
  }

  const lifestyle_risk_sub = clamp(life_pts);

  // ── 4. Asset exposure sub-score ───────────────────────────────────────────
  let asset_pts = 0;

  if (p.owns_vehicle) {
    asset_pts += 8;
    if (p.vehicle_value_mur > 800_000) { asset_pts += 6; explanations.push("High-value vehicle (>MUR 800k): +6 pts"); }
    else explanations.push("Vehicle ownership: +8 pts");
  }
  if (p.owns_property) {
    asset_pts += 8;
    if (p.property_value_mur > 4_000_000) { asset_pts += 6; explanations.push("High-value property (>MUR 4M): +6 pts"); }
    else explanations.push("Property ownership: +8 pts (replacement cost exposure)");
  }
  if (p.owns_business) { asset_pts += 10; explanations.push("Business ownership: +10 pts (liability exposure)"); }

  const asset_exposure_sub = clamp(asset_pts);

  // ── 5. Geographic sub-score ───────────────────────────────────────────────
  let geo_pts = GEOGRAPHIC_RISK[p.geographic_zone] ?? 5;
  if (p.lives_in_flood_prone_area) { geo_pts += 8; explanations.push("Flood-prone area: +8 pts (MU: Port Louis flood 2024; cyclone Batsirai 2022)"); }

  const geographic_risk_sub = clamp(geo_pts);

  // ── Composite risk score ──────────────────────────────────────────────────
  const HEALTH_MAX = 75, FIN_MAX = 48, LIFE_MAX = 25, ASSET_MAX = 32, GEO_MAX = 18;
  const raw_risk =
    norm(health_risk_sub, HEALTH_MAX)            * 0.35 +
    norm(financial_vulnerability_sub, FIN_MAX)   * 0.25 +
    norm(lifestyle_risk_sub, LIFE_MAX)           * 0.15 +
    norm(asset_exposure_sub, ASSET_MAX)          * 0.15 +
    norm(geographic_risk_sub, GEO_MAX)           * 0.10;

  const risk_score = Math.round(clamp(raw_risk) * 10) / 10;

  // ── Insurance need score ──────────────────────────────────────────────────
  let need_pts = 0;

  const dep_count = Math.min(p.dependents, 4);
  const dep_pts = p.dependents >= 5 ? 35 : (DEPENDENTS_NEED[dep_count] ?? 0);
  need_pts += dep_pts;
  if (dep_pts) explanations.push(`${p.dependents} dependents: +${dep_pts} pts (income replacement need)`);

  if (p.emergency_savings_months < 1) need_pts += 18;
  else if (p.emergency_savings_months < 3) need_pts += 10;
  else if (p.emergency_savings_months < 6) need_pts += 5;

  if (p.owns_vehicle) need_pts += 10;
  if (p.owns_property) need_pts += 12;
  if (p.owns_business) need_pts += 12;

  if (p.dependents > 0 && p.emergency_savings_months < 3) {
    need_pts += 8;
    explanations.push("Sole/primary earner with dependents and low savings: +8 pts");
  }

  if (p.has_chronic_condition) need_pts += 15;
  if (p.age > 50) need_pts += 10;
  else if (p.age > 40) need_pts += 5;

  if (p.geographic_zone === "coastal" || p.lives_in_flood_prone_area) need_pts += 8;

  if ((p.employment_type === "gig" || p.employment_type === "self_employed" || p.employment_type === "unemployed") && p.emergency_savings_months < 3) {
    need_pts += 8;
    explanations.push(`Irregular income (${p.employment_type}) + low savings: +8 pts need`);
  }

  const NEED_MAX = 88;
  const need_score = Math.round(clamp((need_pts / NEED_MAX) * 100) * 10) / 10;

  const risk_band = band(risk_score);
  const need_band = band(need_score);

  // ── Recommendations ───────────────────────────────────────────────────────
  const baseRecs = buildRecommendations(p, need_score, risk_score, financial_vulnerability_sub);
  const premium_estimates = estimatePremiums(p, risk_band);

  const recommendations = baseRecs.map((rec) => {
    const prod = MAURITIUS_PRODUCTS[rec.product];
    return {
      ...rec,
      description:     prod?.description,
      key_benefits:    prod?.key_benefits,
      exclusions:      prod?.exclusions_summary,
      providers:       prod?.major_mu_providers,
      premium_estimate: premium_estimates[rec.product],
    };
  });

  const recommended_product_ids = baseRecs
    .filter((r) => r.priority === "CRITICAL" || r.priority === "IMPORTANT")
    .map((r) => r.product);

  const affordability = affordabilityAnalysis(
    p.monthly_income_mur,
    premium_estimates,
    recommended_product_ids
  );

  return {
    risk_score,
    need_score,
    risk_band,
    need_band,
    sub_scores: {
      health_risk: health_risk_sub,
      financial_vulnerability: financial_vulnerability_sub,
      lifestyle_risk: lifestyle_risk_sub,
      asset_exposure: asset_exposure_sub,
      geographic_risk: geographic_risk_sub,
    },
    recommendations,
    premium_estimates,
    affordability,
    protection_gaps: findGaps(p),
    score_explanations: explanations,
    disclaimers: {
      general: "This platform provides informational insurance insights only and does not constitute financial, actuarial, underwriting, or legal advice.",
      premium: "Premium estimates are indicative only and may differ significantly from official insurer quotations.",
      medical: "This platform does not diagnose or assess medical conditions. Health-related questions capture self-reported risk indicators only.",
      data: "Your data is used solely to generate this personalised assessment and is not shared with insurers without your explicit consent.",
    },
  };
}

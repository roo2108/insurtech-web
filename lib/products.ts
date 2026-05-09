export interface InsuranceProduct {
  product_id: string;
  display_name: string;
  category: string;
  description: string;
  key_benefits: string[];
  typical_sum_insured_mur: { min: number; max: number };
  exclusions_summary: string[];
  regulatory_notes: string;
  major_mu_providers: string[];
}

export const MAURITIUS_PRODUCTS: Record<string, InsuranceProduct> = {
  health: {
    product_id: "health",
    display_name: "Health Insurance",
    category: "health",
    description:
      "Covers private medical costs including hospitalisation, surgery, specialist consultations, and sometimes day-care procedures. Complements Mauritius' public health system (free but often slow).",
    key_benefits: [
      "Private hospital room and board",
      "Surgical and anaesthetist fees",
      "Specialist consultations",
      "Diagnostic tests (MRI, blood work)",
      "Some policies cover chronic disease management",
    ],
    typical_sum_insured_mur: { min: 200_000, max: 5_000_000 },
    exclusions_summary: [
      "Pre-existing conditions (often excluded for first 1–2 years)",
      "Cosmetic procedures",
      "Dental (unless specifically added)",
      "Experimental treatments",
    ],
    regulatory_notes: "Regulated by FSC Mauritius under the Insurance Act 2005.",
    major_mu_providers: ["Swan", "MUA", "SICOM", "Jubilee Health"],
  },
  life: {
    product_id: "life",
    display_name: "Life Insurance",
    category: "life",
    description:
      "Pays a lump sum to your beneficiaries if you die. Term life is the simplest and most affordable form. Whole life and endowment products also exist in Mauritius.",
    key_benefits: [
      "Lump-sum payment to family/dependents",
      "Income replacement for breadwinner",
      "Covers outstanding mortgage or debts",
      "Some policies include critical illness rider",
    ],
    typical_sum_insured_mur: { min: 500_000, max: 20_000_000 },
    exclusions_summary: [
      "Suicide within first 2 years of policy",
      "Death from undisclosed pre-existing conditions",
      "War or civil unrest",
    ],
    regulatory_notes:
      "Life insurers must maintain solvency margin per FSC guidelines. Long-term insurance is separately regulated from non-life.",
    major_mu_providers: ["SICOM", "Swan Life", "MUA Life", "LAMCO", "Sun Life"],
  },
  motor: {
    product_id: "motor",
    display_name: "Motor Insurance",
    category: "non_life",
    description:
      "Third-party liability (TPL) motor insurance is LEGALLY COMPULSORY in Mauritius under the Road Traffic Act. Comprehensive cover additionally protects your own vehicle against damage, theft, and fire.",
    key_benefits: [
      "Legal compliance (TPL is mandatory)",
      "Third-party bodily injury and property damage",
      "Own damage (comprehensive only)",
      "Theft and fire cover (comprehensive)",
      "Roadside assistance (some policies)",
    ],
    typical_sum_insured_mur: { min: 200_000, max: 3_000_000 },
    exclusions_summary: [
      "Driving under the influence",
      "Driver without valid licence",
      "Mechanical breakdown (not insurable event)",
      "Use for hire/reward unless specifically covered",
    ],
    regulatory_notes:
      "Compulsory Third Party (CTP) is required by law. Driving without insurance carries criminal penalties.",
    major_mu_providers: ["Swan", "MUA", "SICOM General", "LAMCO", "Jubilee"],
  },
  personal_accident: {
    product_id: "personal_accident",
    display_name: "Personal Accident Insurance",
    category: "non_life",
    description:
      "Pays a fixed benefit if you are injured, permanently disabled, or die as a direct result of an accidental event. Especially important for self-employed and gig workers who lack employer sick-pay.",
    key_benefits: [
      "Accidental death benefit",
      "Permanent total/partial disability lump sum",
      "Weekly income replacement during temporary disability",
      "Medical expense reimbursement",
    ],
    typical_sum_insured_mur: { min: 100_000, max: 2_000_000 },
    exclusions_summary: [
      "Suicide or self-inflicted injuries",
      "Illness (not covered – that's health insurance)",
      "Extreme sports (usually excluded unless declared)",
    ],
    regulatory_notes: "Non-life product regulated by FSC Mauritius.",
    major_mu_providers: ["Swan", "MUA", "Jubilee", "SICOM"],
  },
  home: {
    product_id: "home",
    display_name: "Home / Property Insurance",
    category: "non_life",
    description:
      "Protects the structure and/or contents of your home against perils including cyclone, fire, flood, and theft. Cyclone cover is critical in Mauritius (Category 4+ storms occur approximately every 5–10 years; flash floods now more frequent).",
    key_benefits: [
      "Cyclone damage (structure and roof)",
      "Fire and lightning",
      "Flood and water damage",
      "Burglary and theft",
      "Third-party liability for injuries on your property",
    ],
    typical_sum_insured_mur: { min: 500_000, max: 15_000_000 },
    exclusions_summary: [
      "Gradual deterioration / wear and tear",
      "Flood from the sea (often requires separate marine/coastal rider)",
      "Unoccupied property for >60 days",
    ],
    regulatory_notes:
      "Non-life. If property has a mortgage, bank will usually require this.",
    major_mu_providers: ["Swan", "MUA", "SICOM General", "LAMCO"],
  },
  travel: {
    product_id: "travel",
    display_name: "Travel Insurance",
    category: "non_life",
    description:
      "Single-trip or annual cover for international travel. Medical evacuation cover is especially important for Mauritians travelling to destinations without reciprocal health agreements.",
    key_benefits: [
      "Emergency medical treatment abroad",
      "Medical repatriation / evacuation",
      "Trip cancellation and curtailment",
      "Delayed or lost baggage",
      "Travel delay compensation",
    ],
    typical_sum_insured_mur: { min: 50_000, max: 2_000_000 },
    exclusions_summary: [
      "Pre-existing medical conditions (must be declared)",
      "Travel to war zones or FCO-advised destinations",
      "Extreme sports without add-on",
    ],
    regulatory_notes:
      "Often sold as short-term non-life product; some banks bundle with credit cards.",
    major_mu_providers: ["Swan", "MUA", "SICOM", "Some banks (MCB, SBM)"],
  },
};

export function affordabilityAnalysis(
  monthly_income_mur: number,
  premium_estimates: Record<string, { min_mur: number; max_mur: number; unit: string; disclaimer: string }>,
  recommended_products: string[]
): {
  affordable_budget_mur: number;
  estimated_total_min: number;
  estimated_total_max: number;
  pct_of_income_min: number;
  pct_of_income_max: number;
  is_affordable: boolean;
  guidance: string;
  product_breakdown: Record<string, { min_mur: number; max_mur: number; unit: string; disclaimer: string }>;
} {
  const affordable_budget = monthly_income_mur * 0.05;
  let total_min = 0;
  let total_max = 0;
  const product_breakdown: Record<string, { min_mur: number; max_mur: number; unit: string; disclaimer: string }> = {};

  for (const prod of recommended_products) {
    if (prod in premium_estimates && prod !== "travel") {
      const est = premium_estimates[prod];
      total_min += est.min_mur;
      total_max += est.max_mur;
      product_breakdown[prod] = est;
    }
  }

  const pct_min = monthly_income_mur > 0 ? (total_min / monthly_income_mur) * 100 : 0;
  const pct_max = monthly_income_mur > 0 ? (total_max / monthly_income_mur) * 100 : 0;

  return {
    affordable_budget_mur: Math.round(affordable_budget),
    estimated_total_min: Math.round(total_min),
    estimated_total_max: Math.round(total_max),
    pct_of_income_min: Math.round(pct_min * 10) / 10,
    pct_of_income_max: Math.round(pct_max * 10) / 10,
    is_affordable: total_min <= affordable_budget * 1.2,
    guidance: affordabilityGuidance(pct_min, pct_max),
    product_breakdown,
  };
}

function affordabilityGuidance(pct_min: number, pct_max: number): string {
  if (pct_max <= 5)
    return "These premiums are very manageable within your income. Prioritise getting covered.";
  if (pct_max <= 10)
    return "Premiums are affordable but meaningful. Start with CRITICAL items; add others as income allows.";
  if (pct_max <= 15)
    return "Full coverage may stretch your budget. Prioritise CRITICAL products and consider basic/essential tiers.";
  return "Full coverage may be difficult on your current income. Focus on CRITICAL gaps (health, life if dependents) and look for group/employer schemes.";
}

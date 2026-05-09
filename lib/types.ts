export interface UserProfile {
  age: number;
  gender: string;
  marital_status: string;
  dependents: number;
  monthly_income_mur: number;
  employment_type: string;
  years_employed: number;
  debt_to_income_ratio: number;
  emergency_savings_months: number;
  smoker: boolean;
  alcohol_frequency: string;
  exercise_frequency: string;
  drives_regularly: boolean;
  driving_years_experience: number;
  had_accident_last_3y: boolean;
  bmi_category: string;
  has_chronic_condition: boolean;
  had_hospitalisation_last_2y: boolean;
  family_critical_illness_history: boolean;
  owns_vehicle: boolean;
  vehicle_value_mur: number;
  owns_property: boolean;
  property_value_mur: number;
  owns_business: boolean;
  geographic_zone: string;
  lives_in_flood_prone_area: boolean;
  has_health_insurance: boolean;
  has_life_insurance: boolean;
  has_motor_insurance: boolean;
  has_home_insurance: boolean;
  has_personal_accident: boolean;
}

export interface PremiumEstimate {
  min_mur: number;
  max_mur: number;
  unit: string;
  disclaimer: string;
}

export interface Recommendation {
  product: string;
  label: string;
  priority: "CRITICAL" | "IMPORTANT" | "RECOMMENDED" | "OPTIONAL";
  reason: string;
  description?: string;
  key_benefits?: string[];
  exclusions?: string[];
  providers?: string[];
  premium_estimate?: PremiumEstimate;
}

export interface AffordabilityResult {
  affordable_budget_mur: number;
  estimated_total_min: number;
  estimated_total_max: number;
  pct_of_income_min: number;
  pct_of_income_max: number;
  is_affordable: boolean;
  guidance: string;
  product_breakdown: Record<string, PremiumEstimate>;
}

export interface AssessmentResult {
  risk_score: number;
  need_score: number;
  risk_band: "Low" | "Moderate" | "High";
  need_band: "Low" | "Moderate" | "High";
  sub_scores: {
    health_risk: number;
    financial_vulnerability: number;
    lifestyle_risk: number;
    asset_exposure: number;
    geographic_risk: number;
  };
  recommendations: Recommendation[];
  premium_estimates: Record<string, PremiumEstimate>;
  affordability: AffordabilityResult;
  protection_gaps: string[];
  score_explanations: string[];
  disclaimers: {
    general: string;
    premium: string;
    medical: string;
    data: string;
  };
}

export type FormData = Partial<Record<string, string | number | boolean | string[]>>;

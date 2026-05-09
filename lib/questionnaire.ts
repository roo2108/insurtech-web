export interface FieldOption {
  value: string | number | boolean;
  label: string;
}

export interface FollowUpField {
  id: string;
  label: string;
  type: string;
  options?: FieldOption[];
  maps_to: string;
}

export interface QuestionField {
  id: string;
  label: string;
  type: "number" | "select" | "boolean" | "multi_select";
  placeholder?: string;
  min?: number;
  max?: number;
  hint?: string;
  options?: FieldOption[];
  maps_to: string;
  condition?: string;
  follow_up?: { condition: boolean; field: FollowUpField };
  follow_ups?: { field: FollowUpField }[];
}

export interface QuestionnaireStep {
  step: number;
  title: string;
  subtitle: string;
  disclaimer?: string;
  fields: QuestionField[];
}

export const QUESTIONNAIRE_STEPS: QuestionnaireStep[] = [
  {
    step: 1,
    title: "About You",
    subtitle: "Just a few basics to get started.",
    fields: [
      {
        id: "age",
        label: "How old are you?",
        type: "number",
        placeholder: "e.g. 32",
        min: 18,
        max: 85,
        maps_to: "age",
      },
      {
        id: "gender",
        label: "What is your gender?",
        type: "select",
        options: [
          { value: "male",        label: "Male" },
          { value: "female",      label: "Female" },
          { value: "unspecified", label: "Prefer not to say" },
        ],
        maps_to: "gender",
      },
      {
        id: "marital_status",
        label: "What is your marital status?",
        type: "select",
        options: [
          { value: "single",   label: "Single" },
          { value: "married",  label: "Married / In a civil union" },
          { value: "divorced", label: "Divorced / Separated" },
          { value: "widowed",  label: "Widowed" },
        ],
        maps_to: "marital_status",
      },
      {
        id: "dependents",
        label: "How many people financially depend on you?",
        hint: "Include children, elderly parents, or anyone who relies on your income.",
        type: "select",
        options: [
          { value: 0, label: "None" },
          { value: 1, label: "1 person" },
          { value: 2, label: "2 people" },
          { value: 3, label: "3 people" },
          { value: 4, label: "4 people" },
          { value: 5, label: "5 or more" },
        ],
        maps_to: "dependents",
      },
    ],
  },
  {
    step: 2,
    title: "Your Financial Situation",
    subtitle: "This helps us understand your protection needs. Everything is private.",
    fields: [
      {
        id: "monthly_income_mur",
        label: "What is your approximate monthly income (MUR)?",
        type: "select",
        options: [
          { value: 10000,  label: "Under MUR 17,745 (below minimum wage)" },
          { value: 22000,  label: "MUR 17,745 – 25,000" },
          { value: 32000,  label: "MUR 25,000 – 40,000" },
          { value: 50000,  label: "MUR 40,000 – 60,000" },
          { value: 80000,  label: "MUR 60,000 – 100,000" },
          { value: 150000, label: "Over MUR 100,000" },
        ],
        maps_to: "monthly_income_mur",
      },
      {
        id: "employment_type",
        label: "What best describes your employment?",
        type: "select",
        options: [
          { value: "employed",      label: "Permanently employed" },
          { value: "self_employed", label: "Self-employed / Freelancer" },
          { value: "gig",           label: "Gig worker (Uber, delivery, etc.)" },
          { value: "unemployed",    label: "Currently unemployed" },
          { value: "student",       label: "Student" },
          { value: "retired",       label: "Retired" },
        ],
        maps_to: "employment_type",
      },
      {
        id: "debt_to_income_ratio",
        label: "What share of your monthly income goes toward debt repayments?",
        hint: "Include mortgage, car loan, credit card minimum payments, personal loans.",
        type: "select",
        options: [
          { value: 0.05, label: "None or very little (under 10%)" },
          { value: 0.15, label: "Moderate – about 10–20%" },
          { value: 0.28, label: "Significant – about 20–35%" },
          { value: 0.43, label: "High – about 35–50%" },
          { value: 0.60, label: "Very high – over 50%" },
        ],
        maps_to: "debt_to_income_ratio",
      },
      {
        id: "emergency_savings_months",
        label: "How many months of expenses could you cover with your savings?",
        hint: "If you lost your income today, how long could you manage without debt?",
        type: "select",
        options: [
          { value: 0,  label: "Less than 1 month" },
          { value: 2,  label: "1–3 months" },
          { value: 4,  label: "3–6 months" },
          { value: 9,  label: "6–12 months" },
          { value: 18, label: "Over 1 year" },
        ],
        maps_to: "emergency_savings_months",
      },
    ],
  },
  {
    step: 3,
    title: "Lifestyle & Health",
    subtitle: "These questions help assess your health risk profile. No medical diagnosis is made.",
    disclaimer: "This platform does not diagnose medical conditions. Questions are self-reported risk flags only.",
    fields: [
      {
        id: "smoker",
        label: "Do you currently smoke tobacco (cigarettes, cigars, pipe)?",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "smoker",
      },
      {
        id: "alcohol_frequency",
        label: "How often do you drink alcohol?",
        type: "select",
        options: [
          { value: "none",       label: "Never / very rarely" },
          { value: "occasional", label: "Occasionally (1–2 times/week)" },
          { value: "regular",    label: "Regularly (most days)" },
          { value: "heavy",      label: "Heavily (daily, multiple drinks)" },
        ],
        maps_to: "alcohol_frequency",
      },
      {
        id: "exercise_frequency",
        label: "How often do you exercise?",
        type: "select",
        options: [
          { value: "none",     label: "Never or almost never" },
          { value: "light",    label: "Lightly (1–2 times/week)" },
          { value: "moderate", label: "Moderately (3–4 times/week)" },
          { value: "regular",  label: "Regularly (5+ times/week)" },
        ],
        maps_to: "exercise_frequency",
      },
      {
        id: "bmi_category",
        label: "How would you describe your build?",
        hint: "BMI is used as a general health indicator, not a precise medical measure.",
        type: "select",
        options: [
          { value: "underweight", label: "Underweight (BMI under 18.5)" },
          { value: "normal",      label: "Normal / Healthy (BMI 18.5–25)" },
          { value: "overweight",  label: "Overweight (BMI 25–30)" },
          { value: "obese",       label: "Obese (BMI over 30)" },
        ],
        maps_to: "bmi_category",
      },
      {
        id: "has_chronic_condition",
        label: "Have you been diagnosed with a chronic health condition?",
        hint: "Such as diabetes, hypertension, heart disease, asthma, kidney disease, etc.",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "has_chronic_condition",
      },
      {
        id: "had_hospitalisation_last_2y",
        label: "Have you been hospitalised (overnight) in the last 2 years?",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "had_hospitalisation_last_2y",
      },
      {
        id: "family_critical_illness_history",
        label: "Do any close family members (parents/siblings) have a history of heart disease, cancer, or stroke?",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No / Not sure" },
        ],
        maps_to: "family_critical_illness_history",
      },
    ],
  },
  {
    step: 4,
    title: "Your Assets",
    subtitle: "We need to understand what you have to protect.",
    fields: [
      {
        id: "owns_vehicle",
        label: "Do you own a vehicle?",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "owns_vehicle",
        follow_up: {
          condition: true,
          field: {
            id: "vehicle_value_mur",
            label: "Approximate value of your vehicle (MUR)?",
            type: "select",
            options: [
              { value: 250000,  label: "Under MUR 300,000" },
              { value: 500000,  label: "MUR 300,000 – 600,000" },
              { value: 900000,  label: "MUR 600,000 – 1,200,000" },
              { value: 2000000, label: "Over MUR 1,200,000" },
            ],
            maps_to: "vehicle_value_mur",
          },
        },
      },
      {
        id: "drives_regularly",
        label: "Do you drive regularly (daily or several times a week)?",
        type: "boolean",
        condition: "owns_vehicle == true",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "drives_regularly",
        follow_ups: [
          {
            field: {
              id: "driving_years_experience",
              label: "How many years have you been driving?",
              type: "select",
              options: [
                { value: 1,  label: "Under 2 years" },
                { value: 4,  label: "2–5 years" },
                { value: 8,  label: "5–10 years" },
                { value: 15, label: "Over 10 years" },
              ],
              maps_to: "driving_years_experience",
            },
          },
          {
            field: {
              id: "had_accident_last_3y",
              label: "Have you had a road accident in the last 3 years?",
              type: "boolean",
              options: [
                { value: true,  label: "Yes" },
                { value: false, label: "No" },
              ],
              maps_to: "had_accident_last_3y",
            },
          },
        ],
      },
      {
        id: "owns_property",
        label: "Do you own residential property?",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "owns_property",
        follow_up: {
          condition: true,
          field: {
            id: "property_value_mur",
            label: "Approximate value of your property (MUR)?",
            type: "select",
            options: [
              { value: 2000000,  label: "Under MUR 2,500,000" },
              { value: 4000000,  label: "MUR 2,500,000 – 5,000,000" },
              { value: 8000000,  label: "MUR 5,000,000 – 10,000,000" },
              { value: 15000000, label: "Over MUR 10,000,000" },
            ],
            maps_to: "property_value_mur",
          },
        },
      },
      {
        id: "owns_business",
        label: "Do you own or co-own a business?",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No" },
        ],
        maps_to: "owns_business",
      },
    ],
  },
  {
    step: 5,
    title: "Location & Existing Cover",
    subtitle: "Almost done! These last details help us find gaps in your protection.",
    fields: [
      {
        id: "geographic_zone",
        label: "Where in Mauritius do you live?",
        type: "select",
        hint: "Coastal areas have higher cyclone and flood exposure in Mauritius.",
        options: [
          { value: "coastal", label: "Coastal area (Grand Baie, Flic en Flac, Blue Bay, etc.)" },
          { value: "central", label: "Central plateau (Curepipe, Vacoas, Quatre Bornes, etc.)" },
          { value: "north",   label: "North (Triolet, Pamplemousses area)" },
          { value: "south",   label: "South (Mahébourg, Rivière des Anguilles)" },
          { value: "rural",   label: "Rural / Other" },
        ],
        maps_to: "geographic_zone",
      },
      {
        id: "lives_in_flood_prone_area",
        label: "Is your home in an area prone to flooding?",
        hint: "Many areas in Mauritius experienced flash flooding in 2024.",
        type: "boolean",
        options: [
          { value: true,  label: "Yes" },
          { value: false, label: "No / Not sure" },
        ],
        maps_to: "lives_in_flood_prone_area",
      },
      {
        id: "existing_insurance",
        label: "Which insurance products do you currently have?",
        type: "multi_select",
        options: [
          { value: "has_health_insurance",  label: "Health insurance" },
          { value: "has_life_insurance",    label: "Life insurance" },
          { value: "has_motor_insurance",   label: "Motor insurance" },
          { value: "has_home_insurance",    label: "Home / property insurance" },
          { value: "has_personal_accident", label: "Personal accident insurance" },
          { value: "none",                  label: "None of the above" },
        ],
        maps_to: "existing_insurance_flags",
      },
    ],
  },
];

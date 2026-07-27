export type Gender = "male" | "female";
export type Activity = "sedentary" | "light" | "moderate" | "active" | "athlete";
export type Goal = "weight_loss" | "weight_gain" | "maintain" | "muscle_gain" | "fat_loss";

export interface Profile {
  age: number;
  gender: Gender;
  height: number; // cm
  weight: number; // kg
  activity: Activity;
  goal: Goal;
  likes: string[];
  dislikes: string[];
}

export const ACTIVITY_FACTORS: Record<Activity, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  athlete: 1.9,
};

export const ACTIVITY_LABELS: Record<Activity, string> = {
  sedentary: "Sedentary",
  light: "Light",
  moderate: "Moderate",
  active: "Active",
  athlete: "Athlete",
};

export const GOAL_LABELS: Record<Goal, string> = {
  weight_loss: "Weight Loss",
  weight_gain: "Weight Gain",
  maintain: "Maintain Weight",
  muscle_gain: "Muscle Gain",
  fat_loss: "Fat Loss",
};

export interface HealthMetrics {
  bmi: number;
  bmiCategory: string;
  bmiTone: "low" | "good" | "warn" | "high";
  bmr: number;
  tdee: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  water: number; // liters
  idealWeightRange: [number, number];
}

const GOAL_CALORIE_DELTA: Record<Goal, number> = {
  weight_loss: -0.2,
  fat_loss: -0.18,
  maintain: 0,
  weight_gain: 0.15,
  muscle_gain: 0.12,
};

// grams of protein per kg of bodyweight
const GOAL_PROTEIN_PER_KG: Record<Goal, number> = {
  weight_loss: 1.8,
  fat_loss: 2.0,
  maintain: 1.4,
  weight_gain: 1.6,
  muscle_gain: 2.0,
};

const GOAL_FAT_RATIO: Record<Goal, number> = {
  weight_loss: 0.27,
  fat_loss: 0.28,
  maintain: 0.28,
  weight_gain: 0.3,
  muscle_gain: 0.25,
};

export function bmiCategory(bmi: number): { label: string; tone: HealthMetrics["bmiTone"] } {
  if (bmi < 18.5) return { label: "Underweight", tone: "low" };
  if (bmi < 25) return { label: "Normal weight", tone: "good" };
  if (bmi < 30) return { label: "Overweight", tone: "warn" };
  return { label: "Obese", tone: "high" };
}

export function calculateMetrics(p: Profile): HealthMetrics {
  const hM = p.height / 100;
  const bmi = p.weight / (hM * hM);
  const cat = bmiCategory(bmi);

  // Mifflin–St Jeor
  const bmr =
    10 * p.weight + 6.25 * p.height - 5 * p.age + (p.gender === "male" ? 5 : -161);
  const tdee = bmr * ACTIVITY_FACTORS[p.activity];
  const calories = Math.round(tdee * (1 + GOAL_CALORIE_DELTA[p.goal]));

  const protein = Math.round(p.weight * GOAL_PROTEIN_PER_KG[p.goal]);
  const fat = Math.round((calories * GOAL_FAT_RATIO[p.goal]) / 9);
  const carbs = Math.max(50, Math.round((calories - protein * 4 - fat * 9) / 4));

  const waterBase = p.weight * 0.033;
  const activityBonus = { sedentary: 0, light: 0.25, moderate: 0.5, active: 0.75, athlete: 1 }[
    p.activity
  ];
  const water = Math.round((waterBase + activityBonus) * 10) / 10;

  return {
    bmi: Math.round(bmi * 10) / 10,
    bmiCategory: cat.label,
    bmiTone: cat.tone,
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    calories,
    protein,
    carbs,
    fat,
    water,
    idealWeightRange: [
      Math.round(18.5 * hM * hM),
      Math.round(24.9 * hM * hM),
    ],
  };
}

export const MEAL_SPLIT = {
  breakfast: 0.25,
  lunch: 0.35,
  snack: 0.1,
  dinner: 0.3,
} as const;

export type MealKey = keyof typeof MEAL_SPLIT;

export const MEAL_LABELS: Record<MealKey, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  snack: "Evening Snack",
  dinner: "Dinner",
};

export function healthTips(m: HealthMetrics, p: Profile): string[] {
  const tips: string[] = [
    `Drink at least ${m.water} L of water today — spread it across the day, not all at once.`,
    `Hit roughly ${m.protein} g of protein to protect lean muscle while your body adapts.`,
  ];
  if (m.bmiTone === "high" || m.bmiTone === "warn")
    tips.push("Prioritise high-fibre, high-volume foods — they keep you full on fewer calories.");
  if (m.bmiTone === "low")
    tips.push("Add calorie-dense whole foods like nuts, oats and dairy between main meals.");
  if (p.goal === "muscle_gain")
    tips.push("Split protein across 4 feedings for a steadier muscle-protein synthesis response.");
  if (p.activity === "sedentary")
    tips.push("A 20-minute walk after your largest meal noticeably improves glucose response.");
  if (p.activity === "athlete" || p.activity === "active")
    tips.push("Time carbohydrates around training for better performance and recovery.");
  tips.push("Aim for 7–9 hours of sleep: poor sleep raises appetite hormones the next day.");
  return tips.slice(0, 4);
}

import { FOODS, type Food } from "./foods";
import {
  MEAL_SPLIT,
  type HealthMetrics,
  type MealKey,
  type Profile,
} from "./nutrition";

/**
 * Hybrid recommendation engine
 * 1. Rule-based filtering  — hard constraints (dislikes, meal fit, goal rules)
 * 2. Content-based filtering — cosine similarity against a goal-derived ideal macro vector
 * 3. K-Nearest Neighbours   — similarity to the user's liked foods in nutrient space
 * 4. Nutrition scoring      — dataset-derived quality score
 */

export interface ScoredFood {
  food: Food;
  portion: number; // grams
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  total: number;
  cosine: number;
  knn: number;
  liked: boolean;
  reason: string;
}

export interface MealPlan {
  meal: MealKey;
  targetCalories: number;
  items: ScoredFood[];
  alternatives: ScoredFood[];
}

/** Per-100g macro vector, normalised to unit length for cosine similarity. */
function vector(f: Food): number[] {
  return [f.protein, f.carbs, f.fat, f.fiber, f.calories / 10];
}

function normalize(v: number[]): number[] {
  const mag = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / mag);
}

function cosine(a: number[], b: number[]): number {
  const na = normalize(a);
  const nb = normalize(b);
  return na.reduce((s, x, i) => s + x * nb[i], 0);
}

/** Euclidean distance in scaled nutrient space (used by the KNN stage). */
function distance(a: Food, b: Food): number {
  const d = [
    (a.protein - b.protein) / 20,
    (a.carbs - b.carbs) / 40,
    (a.fat - b.fat) / 20,
    (a.fiber - b.fiber) / 8,
    (a.calories - b.calories) / 200,
  ];
  return Math.sqrt(d.reduce((s, x) => s + x * x, 0));
}

/** Ideal per-100g macro profile derived from the user's goal + macro targets. */
function idealVector(m: HealthMetrics, p: Profile): number[] {
  const pRatio = (m.protein * 4) / m.calories;
  const cRatio = (m.carbs * 4) / m.calories;
  const fRatio = (m.fat * 9) / m.calories;
  const kcalPer100 = p.goal === "weight_loss" || p.goal === "fat_loss" ? 110 : 190;
  return [
    ((kcalPer100 * pRatio) / 4) * 1.2,
    (kcalPer100 * cRatio) / 4,
    (kcalPer100 * fRatio) / 9,
    p.goal === "weight_loss" || p.goal === "fat_loss" ? 5 : 3,
    kcalPer100 / 10,
  ];
}

function matches(name: string, terms: string[]): boolean {
  const n = name.toLowerCase();
  return terms.some((t) => {
    const q = t.trim().toLowerCase();
    return q.length > 1 && (n.includes(q) || q.includes(n));
  });
}

/** Stage 1 — rule-based hard filters. */
function ruleFilter(food: Food, meal: MealKey, p: Profile): boolean {
  if (matches(food.name, p.dislikes)) return false;
  if (!food.meals.includes(meal)) return false;
  if (food.calories < 15 || food.calories > 700) return false;
  if (food.score < 18) return false;
  if (food.category === "condiment" || food.category === "beverage") return false;
  // uncooked / unprepared dataset entries are not meal-ready
  if (/\b(dry|dried|raw|uncooked|powder|concentrate|flour|meal)\b/.test(food.name.toLowerCase()))
    return false;
  if (meal === "breakfast" && food.category === "legume") return false;

  const cutting = p.goal === "weight_loss" || p.goal === "fat_loss";
  if (cutting && (food.calories > 320 || food.sugars > 22 || food.satFat > 9)) return false;
  if (p.goal === "muscle_gain" && food.protein < 3 && food.category !== "grain") return false;
  if (food.sodium > 1.2) return false;
  return true;
}

function portionFor(food: Food, targetCalories: number, slots: number): number {
  const wanted = targetCalories / slots;
  const grams = (wanted / Math.max(food.calories, 1)) * 100;
  return Math.max(40, Math.min(280, Math.round(grams / 10) * 10));
}


function reasonFor(
  food: Food,
  p: Profile,
  liked: boolean,
  cos: number,
): string {
  const bits: string[] = [];
  if (liked) bits.push("it's on your likes list");
  if (food.protein >= 12) bits.push(`high protein (${food.protein} g/100g)`);
  if (food.fiber >= 4) bits.push(`fibre-rich (${food.fiber} g/100g)`);
  if (food.calories <= 120) bits.push("low calorie density");
  if (cos > 0.9) bits.push("macro split closely matches your daily targets");
  if (food.score >= 60) bits.push("excellent overall nutrition score");
  const goalBit =
    p.goal === "weight_loss" || p.goal === "fat_loss"
      ? "keeps you full inside your calorie deficit"
      : p.goal === "muscle_gain"
        ? "supports muscle protein synthesis"
        : p.goal === "weight_gain"
          ? "adds quality calories without junk"
          : "keeps your intake balanced";
  const head = bits.slice(0, 2).join(" and ") || "it fits your nutrient profile";
  return `Picked because ${head} — ${goalBit}.`;
}

export function buildPlan(p: Profile, m: HealthMetrics): MealPlan[] {
  const ideal = idealVector(m, p);
  const likedFoods = FOODS.filter((f) => matches(f.name, p.likes));

  const meals: MealKey[] = ["breakfast", "lunch", "snack", "dinner"];
  const used = new Set<number>();

  return meals.map((meal) => {
    const targetCalories = Math.round(m.calories * MEAL_SPLIT[meal]);
    const candidates = FOODS.filter((f) => ruleFilter(f, meal, p));

    const scored: ScoredFood[] = candidates.map((food) => {
      const cos = cosine(vector(food), ideal);

      // KNN: closeness to the nearest 3 liked foods in nutrient space
      let knn = 0;
      if (likedFoods.length) {
        const dists = likedFoods
          .filter((l) => l.id !== food.id)
          .map((l) => distance(food, l))
          .sort((a, b) => a - b)
          .slice(0, 3);
        if (dists.length) {
          const avg = dists.reduce((s, d) => s + d, 0) / dists.length;
          knn = 1 / (1 + avg);
        }
      }

      const liked = matches(food.name, p.likes);
      const calorieFit =
        1 -
        Math.min(
          1,
          Math.abs(food.calories - targetCalories / 2.2) / (targetCalories / 1.5),
        );

      // meal-appropriateness bonus keeps plates varied and realistic
      const mealBonus =
        (meal === "lunch" || meal === "dinner") && food.category === "protein"
          ? 10
          : meal === "breakfast" && (food.category === "dairy" || food.category === "fruit")
            ? 6
            : 0;

      const total =
        cos * 34 +
        (food.score / 100) * 30 +
        knn * 14 +
        calorieFit * 12 +
        mealBonus +
        (liked ? 22 : 0);


      const portion = portionFor(food, targetCalories, meal === "snack" ? 2 : 3);
      const k = portion / 100;

      return {
        food,
        portion,
        calories: Math.round(food.calories * k),
        protein: Math.round(food.protein * k * 10) / 10,
        carbs: Math.round(food.carbs * k * 10) / 10,
        fat: Math.round(food.fat * k * 10) / 10,
        fiber: Math.round(food.fiber * k * 10) / 10,
        total: Math.round(total * 10) / 10,
        cosine: Math.round(cos * 100) / 100,
        knn: Math.round(knn * 100) / 100,
        liked,
        reason: reasonFor(food, p, liked, cos),
      };
    });

    scored.sort((a, b) => b.total - a.total);

    const picked: ScoredFood[] = [];
    const usedCats = new Set<string>();
    for (const s of scored) {
      if (picked.length >= (meal === "snack" ? 2 : 3)) break;
      if (used.has(s.food.id)) continue;
      if (usedCats.has(s.food.category)) continue;
      picked.push(s);
      usedCats.add(s.food.category);
      used.add(s.food.id);
    }

    const altCats = new Set<string>();
    const alternatives: ScoredFood[] = [];
    for (const s of scored) {
      if (alternatives.length >= 4) break;
      if (used.has(s.food.id) || altCats.has(s.food.category)) continue;
      alternatives.push(s);
      altCats.add(s.food.category);
      used.add(s.food.id);
    }


    return { meal, targetCalories, items: picked, alternatives };
  });
}

export function planTotals(plans: MealPlan[]) {
  const all = plans.flatMap((p) => p.items);
  return all.reduce(
    (acc, i) => ({
      calories: acc.calories + i.calories,
      protein: Math.round((acc.protein + i.protein) * 10) / 10,
      carbs: Math.round((acc.carbs + i.carbs) * 10) / 10,
      fat: Math.round((acc.fat + i.fat) * 10) / 10,
      fiber: Math.round((acc.fiber + i.fiber) * 10) / 10,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 },
  );
}

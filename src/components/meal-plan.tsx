import { CookingPot, Croissant, Moon, Sandwich } from "lucide-react";
import { FoodCard } from "@/components/food-card";
import { MEAL_LABELS, type MealKey } from "@/lib/nutrition";
import type { MealPlan } from "@/lib/recommend";

const ICONS: Record<MealKey, typeof Croissant> = {
  breakfast: Croissant,
  lunch: CookingPot,
  snack: Sandwich,
  dinner: Moon,
};

export function MealPlanSection({ plans }: { plans: MealPlan[] }) {
  return (
    <section className="space-y-8">
      {plans.map((plan) => {
        const Icon = ICONS[plan.meal];
        const kcal = plan.items.reduce((s, i) => s + i.calories, 0);
        return (
          <div key={plan.meal} className="rise-in space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="gradient-primary flex size-10 items-center justify-center rounded-2xl text-primary-foreground shadow-glow">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold">
                    {MEAL_LABELS[plan.meal]}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {kcal} kcal planned · target {plan.targetCalories} kcal
                  </p>
                </div>
              </div>
              <div className="h-2 w-40 overflow-hidden rounded-full bg-muted">
                <div
                  className="gradient-primary h-full rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(100, (kcal / plan.targetCalories) * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {plan.items.map((item) => (
                <FoodCard key={item.food.id} item={item} />
              ))}
            </div>

            {plan.alternatives.length > 0 && (
              <div className="space-y-3 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Healthy alternatives
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {plan.alternatives.map((item) => (
                    <FoodCard key={item.food.id} item={item} compact />
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

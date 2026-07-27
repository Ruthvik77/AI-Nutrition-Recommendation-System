import { Heart, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CATEGORY_LABELS, foodImage } from "@/lib/foods";
import type { ScoredFood } from "@/lib/recommend";
import { cn } from "@/lib/utils";

function Macro({ label, value, unit }: { label: string; value: number; unit: string }) {
  return (
    <div className="rounded-xl bg-muted/60 px-2 py-2 text-center">
      <p className="text-sm font-semibold tabular-nums">
        {value}
        <span className="text-[10px] font-medium text-muted-foreground">{unit}</span>
      </p>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
    </div>
  );
}

export function FoodCard({ item, compact }: { item: ScoredFood; compact?: boolean }) {
  const { food } = item;
  const scoreColor =
    food.score >= 60 ? "var(--primary)" : food.score >= 35 ? "var(--warn)" : "var(--destructive)";

  return (
    <article
      className={cn(
        "glass group overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-glow",
      )}
    >
      <div className="relative overflow-hidden">
        <img
          src={foodImage(food.category)}
          alt={`${food.name} — ${CATEGORY_LABELS[food.category] ?? food.category}`}
          loading="lazy"
          width={768}
          height={512}
          className={cn(
            "w-full object-cover transition-transform duration-700 group-hover:scale-105",
            compact ? "h-24" : "h-36",
          )}
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge variant="secondary" className="rounded-full backdrop-blur-md">
            {CATEGORY_LABELS[food.category] ?? food.category}
          </Badge>
          {item.liked && (
            <Badge className="gap-1 rounded-full">
              <Heart className="size-3" /> Liked
            </Badge>
          )}
        </div>
        <div
          className="absolute bottom-3 right-3 flex size-11 flex-col items-center justify-center rounded-full text-xs font-bold backdrop-blur-md"
          style={{
            backgroundColor: `color-mix(in oklab, ${scoreColor} 22%, transparent)`,
            color: scoreColor,
            border: `1.5px solid ${scoreColor}`,
          }}
          title="Nutrition score"
        >
          {Math.round(food.score)}
          <span className="text-[8px] font-medium uppercase">score</span>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h4 className="line-clamp-1 font-display text-base font-semibold" title={food.name}>
            {food.name}
          </h4>
          <p className="text-xs text-muted-foreground">
            {item.portion} g serving · {item.calories} kcal
          </p>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          <Macro label="Protein" value={item.protein} unit="g" />
          <Macro label="Carbs" value={item.carbs} unit="g" />
          <Macro label="Fat" value={item.fat} unit="g" />
          <Macro label="Fibre" value={item.fiber} unit="g" />
        </div>

        {!compact && (
          <div className="flex gap-2 rounded-2xl border border-primary/20 bg-primary/8 p-3">
            <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <p className="text-xs leading-relaxed text-muted-foreground">{item.reason}</p>
          </div>
        )}
      </div>
    </article>
  );
}

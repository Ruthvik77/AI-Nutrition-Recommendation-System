import {
  Activity,
  Droplets,
  Flame,
  HeartPulse,
  Lightbulb,
  Scale,
  Zap,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CircularProgress } from "@/components/circular-progress";
import { Progress } from "@/components/ui/progress";
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  healthTips,
  type HealthMetrics,
  type Profile,
} from "@/lib/nutrition";
import { cn } from "@/lib/utils";

const TONE_COLOR: Record<HealthMetrics["bmiTone"], string> = {
  low: "var(--aqua)",
  good: "var(--primary)",
  warn: "var(--warn)",
  high: "var(--destructive)",
};

function StatCard({
  icon: Icon,
  label,
  value,
  unit,
  hint,
}: {
  icon: typeof Flame;
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
}) {
  return (
    <div className="glass rise-in rounded-2xl p-5 transition-transform duration-300 hover:-translate-y-1">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Icon className="size-4 text-primary" />
        <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
      </div>
      <p className="mt-3 font-display text-3xl font-bold tabular-nums">
        {value}
        {unit && <span className="ml-1 text-base font-medium text-muted-foreground">{unit}</span>}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function HealthSummary({
  metrics: m,
  profile: p,
  consumed,
}: {
  metrics: HealthMetrics;
  profile: Profile;
  consumed: { calories: number; protein: number; carbs: number; fat: number; fiber: number };
}) {
  const macroData = [
    { name: "Protein", value: m.protein * 4, color: "var(--chart-1)", grams: m.protein },
    { name: "Carbs", value: m.carbs * 4, color: "var(--chart-2)", grams: m.carbs },
    { name: "Fat", value: m.fat * 9, color: "var(--chart-3)", grams: m.fat },
  ];

  const tips = healthTips(m, p);

  return (
    <section className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass rise-in rounded-2xl p-5">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Scale className="size-4 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wide">Body Mass Index</span>
          </div>
          <div className="mt-3 flex items-end gap-3">
            <p className="font-display text-4xl font-bold tabular-nums">{m.bmi}</p>
            <span
              className="mb-1 rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: `color-mix(in oklab, ${TONE_COLOR[m.bmiTone]} 18%, transparent)`,
                color: TONE_COLOR[m.bmiTone],
              }}
            >
              {m.bmiCategory}
            </span>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full transition-all duration-1000"
              style={{
                width: `${Math.min(100, (m.bmi / 40) * 100)}%`,
                backgroundColor: TONE_COLOR[m.bmiTone],
              }}
            />
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Healthy weight range: {m.idealWeightRange[0]}–{m.idealWeightRange[1]} kg
          </p>
        </div>

        <StatCard
          icon={Flame}
          label="Daily Calories"
          value={m.calories}
          unit="kcal"
          hint={`${GOAL_LABELS[p.goal]} target`}
        />
        <StatCard
          icon={Zap}
          label="BMR"
          value={m.bmr}
          unit="kcal"
          hint="At complete rest (Mifflin–St Jeor)"
        />
        <StatCard
          icon={Activity}
          label="TDEE"
          value={m.tdee}
          unit="kcal"
          hint={`${ACTIVITY_LABELS[p.activity]} activity`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass rise-in rounded-3xl p-6">
          <h3 className="mb-4 text-base font-semibold">Macronutrient Distribution</h3>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={macroData}
                  dataKey="value"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                  stroke="none"
                >
                  {macroData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--popover)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    color: "var(--popover-foreground)",
                  }}
                  formatter={(v: number, n) => [`${Math.round(v)} kcal`, n as string]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {macroData.map((d) => (
              <div key={d.name}>
                <span
                  className="mx-auto mb-1 block size-2.5 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                <p className="text-sm font-semibold tabular-nums">{d.grams} g</p>
                <p className="text-xs text-muted-foreground">{d.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rise-in flex flex-col items-center justify-center gap-6 rounded-3xl p-6 sm:flex-row lg:flex-col">
          <CircularProgress
            value={m.water}
            max={m.water}
            unit="L"
            label="Daily Water Intake"
            sublabel="target"
            color="var(--ocean)"
          />
          <div className="flex items-center gap-2 text-center text-xs text-muted-foreground">
            <Droplets className="size-4 text-accent" />
            About {Math.round(m.water / 0.25)} glasses across the day
          </div>
        </div>

        <div className="glass rise-in space-y-4 rounded-3xl p-6">
          <h3 className="text-base font-semibold">Nutrition Summary</h3>
          {[
            { label: "Calories", value: consumed.calories, target: m.calories, unit: "kcal", color: "var(--chart-1)" },
            { label: "Protein", value: consumed.protein, target: m.protein, unit: "g", color: "var(--chart-2)" },
            { label: "Carbohydrates", value: consumed.carbs, target: m.carbs, unit: "g", color: "var(--chart-4)" },
            { label: "Fat", value: consumed.fat, target: m.fat, unit: "g", color: "var(--chart-3)" },
            { label: "Fibre", value: consumed.fiber, target: 30, unit: "g", color: "var(--chart-5)" },
          ].map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{row.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {Math.round(row.value)} / {row.target} {row.unit}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${Math.min(100, (row.value / row.target) * 100)}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass rise-in rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <HeartPulse className="size-5 text-primary" />
          <h3 className="text-base font-semibold">Daily Health Tips</h3>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {tips.map((t) => (
            <div
              key={t}
              className={cn(
                "flex gap-3 rounded-2xl border border-border/60 bg-background/50 p-4",
                "transition-colors hover:border-primary/40",
              )}
            >
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-accent" />
              <p className="text-sm text-muted-foreground">{t}</p>
            </div>
          ))}
        </div>
      </div>

      <Progress value={0} className="hidden" />
    </section>
  );
}

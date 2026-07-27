import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Brain, Leaf, RefreshCw, Salad, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HealthSummary } from "@/components/health-summary";
import { MealPlanSection } from "@/components/meal-plan";
import { ProfileForm } from "@/components/profile-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { FOODS } from "@/lib/foods";
import { calculateMetrics, type Profile } from "@/lib/nutrition";
import { buildPlan, planTotals } from "@/lib/recommend";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NutriSense — AI Personalized Nutrition & Meal Plans" },
      {
        name: "description",
        content:
          "Get an AI-personalized meal plan in seconds. NutriSense calculates BMI, BMR, TDEE, macros and water intake, then recommends foods from a 2,300+ item nutrition dataset.",
      },
      { property: "og:title", content: "NutriSense — AI Personalized Nutrition" },
      {
        property: "og:description",
        content:
          "Personalized calories, macros and a full daily meal plan built from your body metrics, goal and food preferences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [profile, setProfile] = useState<Profile | null>(null);

  const metrics = useMemo(() => (profile ? calculateMetrics(profile) : null), [profile]);
  const plans = useMemo(
    () => (profile && metrics ? buildPlan(profile, metrics) : null),
    [profile, metrics],
  );
  const totals = useMemo(() => (plans ? planTotals(plans) : null), [plans]);

  return (
    <main className="min-h-screen">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 gradient-hero">
        <div className="float-slow absolute -left-24 top-10 size-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="float-slow absolute -right-24 top-1/3 size-96 rounded-full bg-accent/20 blur-3xl" />
      </div>

      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="gradient-primary flex size-10 items-center justify-center rounded-2xl text-primary-foreground shadow-glow">
            <Leaf className="size-5" />
          </span>
          <div>
            <p className="font-display text-lg font-bold leading-none">NutriSense</p>
            <p className="text-xs text-muted-foreground">AI Nutrition Intelligence</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {profile && (
            <Button
              variant="outline"
              className="glass rounded-full border-0"
              onClick={() => setProfile(null)}
            >
              <RefreshCw className="size-4" />
              <span className="hidden sm:inline">New plan</span>
            </Button>
          )}
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-8">
        {!profile ? (
          <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="rise-in space-y-6 pt-6 lg:pt-16">
              <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold">
                <Sparkles className="size-3.5 text-primary" />
                Powered by {FOODS.length.toLocaleString()} analysed foods
              </span>
              <h1 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
                Your nutrition,
                <br />
                <span className="text-gradient">personalised by AI.</span>
              </h1>
              <p className="max-w-md text-base text-muted-foreground">
                Answer six simple questions. NutriSense computes your BMI, BMR, TDEE, macro and
                hydration targets, then builds a full day of meals from a cleaned nutrition
                dataset — no signup, no questionnaires.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { icon: Brain, title: "Hybrid AI", text: "Rules + cosine similarity + KNN" },
                  { icon: Salad, title: "Real dataset", text: "2,300+ cleaned food records" },
                  { icon: Leaf, title: "Preference-aware", text: "Never suggests your dislikes" },
                ].map((f) => (
                  <div key={f.title} className="glass rounded-2xl p-4">
                    <f.icon className="size-4 text-primary" />
                    <p className="mt-2 text-sm font-semibold">{f.title}</p>
                    <p className="text-xs text-muted-foreground">{f.text}</p>
                  </div>
                ))}
              </div>
            </div>
            <ProfileForm onSubmit={setProfile} />
          </div>
        ) : (
          metrics &&
          plans &&
          totals && (
            <div className="space-y-10">
              <div className="rise-in">
                <h1 className="font-display text-3xl font-bold sm:text-4xl">
                  Your daily health dashboard
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Generated from your body metrics, activity level, goal and food preferences.
                </p>
              </div>

              <HealthSummary metrics={metrics} profile={profile} consumed={totals} />

              <div className="rise-in">
                <h2 className="font-display text-2xl font-bold">Recommended meals</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Ranked by calorie suitability, macro balance, your goal, preferences and overall
                  nutritional quality.
                </p>
              </div>

              <MealPlanSection plans={plans} />
            </div>
          )
        )}
      </div>

      <footer className="border-t border-border/60 py-8 text-center text-xs text-muted-foreground">
        NutriSense provides general nutrition guidance and is not medical advice.
      </footer>
    </main>
  );
}

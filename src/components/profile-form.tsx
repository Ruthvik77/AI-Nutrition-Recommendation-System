import { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QUICK_PICKS } from "@/lib/foods";
import {
  ACTIVITY_LABELS,
  GOAL_LABELS,
  type Activity,
  type Gender,
  type Goal,
  type Profile,
} from "@/lib/nutrition";
import { cn } from "@/lib/utils";

interface Props {
  onSubmit: (p: Profile) => void;
  initial?: Profile;
}

const DEFAULTS: Profile = {
  age: 28,
  gender: "male",
  height: 175,
  weight: 72,
  activity: "moderate",
  goal: "maintain",
  likes: [],
  dislikes: [],
};

function TagField({
  label,
  hint,
  values,
  onChange,
  tone,
}: {
  label: string;
  hint: string;
  values: string[];
  onChange: (v: string[]) => void;
  tone: "like" | "dislike";
}) {
  const [text, setText] = useState("");

  const add = (v: string) => {
    const item = v.trim();
    if (!item) return;
    if (values.some((x) => x.toLowerCase() === item.toLowerCase())) return;
    onChange([...values, item]);
    setText("");
  };

  return (
    <div className="space-y-2">
      <Label className="text-sm font-semibold">{label}</Label>
      <div className="flex gap-2">
        <Input
          value={text}
          placeholder={hint}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(text);
            }
          }}
        />
        <Button type="button" variant="secondary" onClick={() => add(text)}>
          Add
        </Button>
      </div>
      {values.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {values.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onChange(values.filter((x) => x !== v))}
              className={cn(
                "group inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                tone === "like"
                  ? "bg-primary/12 text-primary hover:bg-primary/20"
                  : "bg-destructive/12 text-destructive hover:bg-destructive/20",
              )}
            >
              {v}
              <X className="size-3 opacity-60 group-hover:opacity-100" />
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5 pt-1">
        {QUICK_PICKS.filter(
          (q) => !values.some((v) => v.toLowerCase() === q.toLowerCase()),
        )
          .slice(0, 10)
          .map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => add(q)}
              className="rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              + {q}
            </button>
          ))}
      </div>
    </div>
  );
}

export function ProfileForm({ onSubmit, initial }: Props) {
  const [p, setP] = useState<Profile>(initial ?? DEFAULTS);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) =>
    setP((prev) => ({ ...prev, [k]: v }));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(p);
      }}
      className="glass rise-in space-y-7 rounded-3xl p-6 sm:p-8"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="age">Age — {p.age} years</Label>
          <Slider
            id="age"
            min={12}
            max={90}
            step={1}
            value={[p.age]}
            onValueChange={([v]) => set("age", v)}
          />
        </div>

        <div className="space-y-2">
          <Label>Gender</Label>
          <div className="grid grid-cols-2 gap-2">
            {(["male", "female"] as Gender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => set("gender", g)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-sm font-medium capitalize transition-all",
                  p.gender === g
                    ? "gradient-primary border-transparent text-primary-foreground shadow-glow"
                    : "border-border bg-background/60 text-muted-foreground hover:border-primary/40",
                )}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="height">Height — {p.height} cm</Label>
          <Slider
            id="height"
            min={120}
            max={215}
            step={1}
            value={[p.height]}
            onValueChange={([v]) => set("height", v)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="weight">Weight — {p.weight} kg</Label>
          <Slider
            id="weight"
            min={30}
            max={180}
            step={1}
            value={[p.weight]}
            onValueChange={([v]) => set("weight", v)}
          />
        </div>

        <div className="space-y-2">
          <Label>Activity level</Label>
          <Select
            value={p.activity}
            onValueChange={(v) => set("activity", v as Activity)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ACTIVITY_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Goal</Label>
          <Select value={p.goal} onValueChange={(v) => set("goal", v as Goal)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(GOAL_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>
                  {v}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <TagField
          label="Foods you like"
          hint="e.g. salmon, oats…"
          values={p.likes}
          onChange={(v) => set("likes", v)}
          tone="like"
        />
        <TagField
          label="Foods you dislike"
          hint="e.g. liver, olives…"
          values={p.dislikes}
          onChange={(v) => set("dislikes", v)}
          tone="dislike"
        />
      </div>

      <Button type="submit" size="lg" className="w-full rounded-xl shadow-glow">
        <Sparkles className="size-4" />
        Generate my nutrition plan
      </Button>
    </form>
  );
}

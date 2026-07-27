import { cn } from "@/lib/utils";

interface Props {
  value: number;
  max: number;
  label: string;
  sublabel?: string;
  unit?: string;
  color?: string;
  size?: number;
  className?: string;
}

export function CircularProgress({
  value,
  max,
  label,
  sublabel,
  unit,
  color = "var(--primary)",
  size = 140,
  className,
}: Props) {
  const pct = Math.max(0, Math.min(1, value / max));
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct)}
            style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-bold tabular-nums">
            {value}
            {unit && <span className="ml-0.5 text-sm font-medium">{unit}</span>}
          </span>
          {sublabel && (
            <span className="text-xs text-muted-foreground">{sublabel}</span>
          )}
        </div>
      </div>
      <span className="mt-3 text-sm font-medium text-muted-foreground">{label}</span>
    </div>
  );
}

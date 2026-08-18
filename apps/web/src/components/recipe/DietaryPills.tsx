import type { DietaryFlags } from "@/src/types";

interface PillConfig {
  label: string;
  bg: string;
  text: string;
  border: string;
}

const PILL_MAP: Record<keyof DietaryFlags, PillConfig> = {
  vegan: {
    label: "Vegan",
    bg: "var(--color-success-muted)",
    text: "var(--color-success)",
    border: "var(--color-success-border)",
  },
  glutenFree: {
    label: "Gluten-free",
    bg: "var(--color-warning-muted)",
    text: "var(--color-warning)",
    border: "var(--color-warning-border)",
  },
  containsNuts: {
    label: "Contains nuts",
    bg: "var(--color-error-muted)",
    text: "var(--color-error)",
    border: "var(--color-error-border)",
  },
  containsDairy: {
    label: "Contains dairy",
    bg: "var(--color-info-muted)",
    text: "var(--color-info)",
    border: "var(--color-info-border)",
  },
};

interface DietaryPillsProps {
  flags: DietaryFlags;
}

export function DietaryPills({ flags }: DietaryPillsProps) {
  const active = (Object.keys(PILL_MAP) as (keyof DietaryFlags)[]).filter(
    (k) => flags[k]
  );

  if (active.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
      {active.map((key) => {
        const cfg = PILL_MAP[key];
        return (
          <span
            key={key}
            className="text-label"
            style={{
              backgroundColor: cfg.bg,
              color: cfg.text,
              border: `1px solid ${cfg.border}`,
              borderRadius: "var(--radius-sm)",
              padding: "2px 8px",
              display: "inline-block",
            }}
          >
            {cfg.label}
          </span>
        );
      })}
    </div>
  );
}

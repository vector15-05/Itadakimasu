import type { Nutrition } from "@/src/types";

interface NutritionPanelProps {
  nutrition: Nutrition;
  multiplier: number;
}

interface StatBlock {
  label: string;
  value: number;
  unit: string;
}

export function NutritionPanel({ nutrition, multiplier }: NutritionPanelProps) {
  const stats: StatBlock[] = [
    {
      label: "Calories",
      value: Math.round(nutrition.caloriesPerServing * multiplier),
      unit: "kcal",
    },
    {
      label: "Protein",
      value: Math.round(nutrition.proteinG * multiplier),
      unit: "g",
    },
    {
      label: "Carbs",
      value: Math.round(nutrition.carbsG * multiplier),
      unit: "g",
    },
    {
      label: "Fat",
      value: Math.round(nutrition.fatG * multiplier),
      unit: "g",
    },
  ];

  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md)",
        padding: "20px",
      }}
    >
      <p
        className="text-small"
        style={{
          color: "var(--color-text-tertiary)",
          fontStyle: "italic",
          marginBottom: "16px",
        }}
      >
        AI estimate — not for medical use
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "16px",
        }}
      >
        {stats.map((stat) => (
          <div key={stat.label}>
            <div
              className="text-h2"
              style={{ color: "var(--color-text-primary)" }}
            >
              {stat.value}
              <span
                className="text-label"
                style={{
                  color: "var(--color-text-tertiary)",
                  marginLeft: "4px",
                }}
              >
                {stat.unit}
              </span>
            </div>
            <div
              className="text-label"
              style={{ color: "var(--color-text-tertiary)", marginTop: "2px" }}
            >
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

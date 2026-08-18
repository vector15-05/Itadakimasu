import type { Difficulty } from "@/src/types";

interface DifficultyBarProps {
  difficulty: Difficulty;
}

function scoreToFilled(score: number): number {
  if (score <= 2) return 1;
  if (score === 3) return 2;
  return 3;
}

export function DifficultyBar({ difficulty }: DifficultyBarProps) {
  const filled = scoreToFilled(difficulty.techniqueScore);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px", alignItems: "flex-end" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <span
          className="text-label"
          style={{ color: "var(--color-text-tertiary)" }}
        >
          Technique {difficulty.techniqueScore}/5
        </span>
        <span
          className="text-small"
          style={{ color: "var(--color-text-tertiary)" }}
        >
          {difficulty.timeMinutes} min
        </span>
      </div>
      <div style={{ display: "flex", gap: "3px" }}>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              width: "28px",
              height: "6px",
              borderRadius: "var(--radius-sm)",
              backgroundColor:
                i <= filled
                  ? "var(--color-orange)"
                  : "rgba(232, 105, 60, 0.25)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

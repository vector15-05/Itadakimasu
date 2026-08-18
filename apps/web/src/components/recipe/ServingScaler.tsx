"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

interface ServingScalerProps {
  onMultiplierChange: (multiplier: number) => void;
}

export function ServingScaler({ onMultiplierChange }: ServingScalerProps) {
  const [multiplier, setMultiplier] = useState(1);

  function decrement() {
    const next = Math.max(1, multiplier - 1);
    setMultiplier(next);
    onMultiplierChange(next);
  }

  function increment() {
    const next = Math.min(20, multiplier + 1);
    setMultiplier(next);
    onMultiplierChange(next);
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
      <span
        className="text-label"
        style={{ color: "var(--color-text-tertiary)" }}
      >
        Servings
      </span>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <button
          onClick={decrement}
          disabled={multiplier <= 1}
          aria-label="Decrease servings"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "9999px",
            border: "1px solid var(--color-border)",
            backgroundColor: "transparent",
            color: multiplier <= 1 ? "var(--color-text-tertiary)" : "var(--color-text-surface)",
            cursor: multiplier <= 1 ? "default" : "pointer",
            opacity: multiplier <= 1 ? 0.4 : 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Minus size={14} aria-hidden="true" />
        </button>

        <span
          className="text-h3"
          style={{
            fontFamily: "var(--font-mono)",
            color: "var(--color-text-primary)",
            minWidth: "32px",
            textAlign: "center",
          }}
        >
          {multiplier}
        </span>

        <button
          onClick={increment}
          disabled={multiplier >= 20}
          aria-label="Increase servings"
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "9999px",
            border: "1px solid var(--color-border)",
            backgroundColor: "transparent",
            color: multiplier >= 20 ? "var(--color-text-tertiary)" : "var(--color-text-surface)",
            cursor: multiplier >= 20 ? "default" : "pointer",
            opacity: multiplier >= 20 ? 0.4 : 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Plus size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

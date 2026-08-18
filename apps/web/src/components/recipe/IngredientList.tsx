"use client";

import { useState, useRef, useEffect } from "react";
import { ArrowLeftRight } from "lucide-react";
import { api } from "@/src/lib/api";
import { Skeleton } from "@/src/components/ui/Skeleton";
import type { Ingredient, SubstituteResponse } from "@/src/types";

interface IngredientListProps {
  ingredients: Ingredient[];
  multiplier: number;
}

type SubState = "idle" | "loading" | "loaded" | "error";

function formatQty(quantity: number, multiplier: number, isScalable: boolean): string {
  if (!isScalable) return String(quantity);
  const scaled = (quantity * multiplier).toFixed(1);
  return scaled.endsWith(".0") ? scaled.slice(0, -2) : scaled;
}

export function IngredientList({ ingredients, multiplier }: IngredientListProps) {
  const [openIngredient, setOpenIngredient] = useState<string | null>(null);
  const [substituteState, setSubstituteState] = useState<Record<string, SubState>>({});
  const [substituteData, setSubstituteData] = useState<Record<string, SubstituteResponse>>({});
  const [substituteError, setSubstituteError] = useState<Record<string, string>>({});
  const [prevMultiplier, setPrevMultiplier] = useState(multiplier);

  const prefersMotion =
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: no-preference)").matches
      : false;

  const quantityRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  useEffect(() => {
    if (multiplier !== prevMultiplier && prefersMotion) {
      // Trigger clip-path wipe animation on all quantity spans
      Object.values(quantityRefs.current).forEach((el) => {
        if (!el) return;
        el.style.animation = "none";
        // Force reflow
        void el.offsetHeight;
        el.style.animation = "quantity-wipe 60ms var(--ease-exit) both";
      });
      setPrevMultiplier(multiplier);
    }
  }, [multiplier, prevMultiplier, prefersMotion]);

  async function handleSubstituteToggle(ingredientName: string) {
    if (openIngredient === ingredientName) {
      setOpenIngredient(null);
      return;
    }

    setOpenIngredient(ingredientName);

    if (substituteState[ingredientName] === "loaded" || substituteState[ingredientName] === "loading") {
      return;
    }

    setSubstituteState((s) => ({ ...s, [ingredientName]: "loading" }));
    try {
      const data = await api.getSubstitutes(ingredientName);
      setSubstituteData((d) => ({ ...d, [ingredientName]: data }));
      setSubstituteState((s) => ({ ...s, [ingredientName]: "loaded" }));
    } catch {
      setSubstituteError((e) => ({ ...e, [ingredientName]: "Couldn't load substitutes." }));
      setSubstituteState((s) => ({ ...s, [ingredientName]: "error" }));
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      {ingredients.map((ingredient) => {
        const isOpen = openIngredient === ingredient.name;
        const subState = substituteState[ingredient.name] ?? "idle";
        const sub = substituteData[ingredient.name];
        const subErr = substituteError[ingredient.name];

        return (
          <div key={ingredient.id}>
            {/* Ingredient row */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                padding: "10px 0",
                borderBottom: "1px solid var(--color-border-subtle)",
              }}
              className="group"
            >
              {/* Quantity + unit */}
              <span
                ref={(el) => { quantityRefs.current[ingredient.name] = el; }}
                className="text-mono"
                style={{
                  color: "var(--color-orange)",
                  minWidth: "80px",
                  display: "inline-block",
                }}
              >
                {formatQty(ingredient.quantity, multiplier, ingredient.isScalable)}{" "}
                {ingredient.unit}
              </span>

              {/* Name */}
              <span className="text-body" style={{ color: "var(--color-text-primary)", flex: 1 }}>
                {ingredient.name}
                {!ingredient.isScalable && (
                  <span
                    className="text-small"
                    style={{ color: "var(--color-text-tertiary)", marginLeft: "6px", fontStyle: "italic" }}
                  >
                    to taste
                  </span>
                )}
              </span>

              {/* Substitute toggle */}
              <button
                onClick={() => handleSubstituteToggle(ingredient.name)}
                aria-label={`Find substitutes for ${ingredient.name}`}
                aria-expanded={isOpen}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: isOpen ? "var(--color-orange)" : "var(--color-text-tertiary)",
                  display: "flex",
                  alignItems: "center",
                  padding: "4px",
                  borderRadius: "4px",
                  opacity: 0,
                  transition: "opacity var(--duration-micro), color var(--duration-micro)",
                }}
                className="group-hover:opacity-100"
              >
                <ArrowLeftRight size={14} aria-hidden="true" />
              </button>
            </div>

            {/* Substitute drawer */}
            <div
              style={{
                overflow: "hidden",
                maxHeight: isOpen ? "400px" : "0",
                transition: `max-height var(--duration-default) var(--ease-default)`,
              }}
            >
              <div
                style={{
                  padding: "12px 0 12px 92px",
                  backgroundColor: "var(--color-surface)",
                  borderRadius: "var(--radius-sm)",
                  margin: "4px 0",
                }}
              >
                {subState === "loading" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <Skeleton height="16px" width="60%" />
                    <Skeleton height="14px" width="80%" />
                  </div>
                )}
                {subState === "error" && (
                  <span className="text-small" style={{ color: "var(--color-error)" }}>
                    {subErr}
                  </span>
                )}
                {subState === "loaded" && sub && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {sub.substitutes.slice(0, 3).map((s, i) => (
                      <div key={i} style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                          <span className="text-body" style={{ color: "var(--color-text-primary)" }}>
                            {s.name}
                          </span>
                          <span className="text-mono" style={{ color: "var(--color-orange)", fontSize: "12px" }}>
                            {s.ratio}
                          </span>
                        </div>
                        <span className="text-small" style={{ color: "var(--color-text-tertiary)" }}>
                          {s.note}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

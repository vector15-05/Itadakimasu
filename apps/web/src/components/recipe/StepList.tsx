"use client";

import { useEffect, useRef } from "react";

interface Step {
  stepNumber: number;
  instruction: string;
}

interface StepListProps {
  steps: Step[];
}

export function StepList({ steps }: StepListProps) {
  const stepsRef = useRef<(HTMLDivElement | null)[]>([]);
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) return;
    mounted.current = true;

    const prefersMotion = window.matchMedia(
      "(prefers-reduced-motion: no-preference)"
    ).matches;
    if (!prefersMotion) return;

    stepsRef.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(() => {
        if (!el) return;
        el.style.transition = `opacity var(--duration-enter) var(--ease-default), transform var(--duration-enter) var(--ease-default)`;
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
      }, i * 60);
    });
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {steps.map((step, i) => (
        <div
          key={step.stepNumber}
          ref={(el) => { stepsRef.current[i] = el; }}
          style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}
        >
          {/* Step number */}
          <span
            className="text-mono"
            style={{
              fontSize: "22px",
              color: "var(--color-text-tertiary)",
              minWidth: "32px",
              textAlign: "right",
              lineHeight: "1.65",
              flexShrink: 0,
            }}
          >
            {step.stepNumber}
          </span>

          {/* Instruction */}
          <p
            className="text-body"
            style={{ color: "var(--color-text-primary)", margin: 0 }}
          >
            {step.instruction}
          </p>
        </div>
      ))}
    </div>
  );
}

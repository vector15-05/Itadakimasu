import { forwardRef } from "react";

type Variant = "primary" | "ghost" | "destructive";
type Size = "default" | "sm" | "icon";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const sizeStyles: Record<Size, string> = {
  default: "h-11 px-5",
  sm: "h-8 px-3 text-small",
  icon: "h-10 w-10 p-0 flex items-center justify-center",
};

const variantStyles: Record<Variant, string> = {
  primary: [
    "bg-[var(--color-orange)] text-[var(--color-orange-text)]",
    "@media (hover: hover) { &:hover { background-color: var(--color-orange-hover); } }",
    "active:scale-[0.97]",
  ].join(" "),
  ghost: [
    "bg-transparent border border-[var(--color-border)] text-[var(--color-text-surface)]",
    "hover:border-[#3E3C38] hover:text-[var(--color-text-primary)]",
  ].join(" "),
  destructive: [
    "bg-[var(--color-error-muted)] border border-[var(--color-error)] text-[#E87070]",
  ].join(" "),
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = "primary", size = "default", className = "", children, disabled, ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        disabled={disabled}
        style={{
          borderRadius: "8px",
          fontWeight: 500,
          transitionDuration: "var(--duration-micro)",
          transitionProperty: "background-color, border-color, color, transform, opacity",
          transitionTimingFunction: "ease",
          cursor: disabled ? "default" : "pointer",
          opacity: disabled ? 0.4 : 1,
          pointerEvents: disabled ? "none" : "auto",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "6px",
          textDecoration: "none",
          userSelect: "none",
          whiteSpace: "nowrap",
          border: variant === "primary" ? "none" : undefined,
        }}
        className={[
          sizeStyles[size],
          variantStyles[variant],
          "text-h3 font-medium",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      >
        {children}
      </button>
    );
  }
);

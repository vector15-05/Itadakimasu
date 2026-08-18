import { forwardRef } from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className = "", ...props }, ref) {
    return (
      <input
        ref={ref}
        style={{
          backgroundColor: "var(--color-bg)",
          border: "1px solid var(--color-border)",
          borderRadius: "8px",
          height: "44px",
          padding: "0 14px",
          color: "var(--color-text-primary)",
          width: "100%",
          fontSize: "15px",
          fontFamily: "var(--font-ui)",
          outline: "none",
          transitionProperty: "border-color",
          transitionDuration: "var(--duration-micro)",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "var(--color-orange)";
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = "var(--color-border)";
          props.onBlur?.(e);
        }}
        className={className}
        {...props}
      />
    );
  }
);

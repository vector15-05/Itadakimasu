interface CardProps {
  children: React.ReactNode;
  hover?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function Card({ children, hover = false, className = "", style }: CardProps) {
  return (
    <div
      style={{
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-md)",
        padding: "24px",
        transitionProperty: hover ? "border-color" : undefined,
        transitionDuration: hover ? "var(--duration-default)" : undefined,
        ...style,
      }}
      onMouseEnter={hover ? (e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "#3E3C38"; } : undefined}
      onMouseLeave={hover ? (e) => { (e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border)"; } : undefined}
      className={className}
    >
      {children}
    </div>
  );
}

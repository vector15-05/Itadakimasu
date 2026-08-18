interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  className?: string;
}

export function Skeleton({ width, height, className = "" }: SkeletonProps) {
  return (
    <div
      style={{
        backgroundColor: "var(--color-surface-raised)",
        borderRadius: "var(--radius-md)",
        width: width ?? "100%",
        height: height ?? "16px",
        overflow: "hidden",
        position: "relative",
      }}
      className={className}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.05) 50%, transparent 100%)",
          backgroundSize: "200% 100%",
        }}
        className="animate-shimmer"
        aria-hidden="true"
      />
    </div>
  );
}

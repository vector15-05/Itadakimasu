"use client";

import { useState, useEffect, useRef } from "react";
import { HistoryCard } from "./HistoryCard";
import { Spinner } from "@/src/components/ui/Spinner";
import { api } from "@/src/lib/api";
import type { HistoryResponse, Recipe } from "@/src/types";

interface HistoryFeedProps {
  initialData: HistoryResponse;
}

function EmptyBowlSvg() {
  return (
    <svg
      width="120"
      height="100"
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Bowl body */}
      <path
        d="M20 45 Q20 80 60 82 Q100 80 100 45 Z"
        stroke="var(--color-border)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      {/* Bowl rim */}
      <ellipse
        cx="60"
        cy="45"
        rx="40"
        ry="8"
        stroke="var(--color-border)"
        strokeWidth="2.5"
        fill="none"
      />
      {/* Orange accent — chopsticks resting on bowl */}
      <line
        x1="30"
        y1="30"
        x2="95"
        y2="42"
        stroke="var(--color-orange)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <line
        x1="25"
        y1="36"
        x2="90"
        y2="48"
        stroke="var(--color-orange)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Steam lines */}
      <path
        d="M45 35 Q47 28 45 21"
        stroke="var(--color-border)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M60 32 Q62 25 60 18"
        stroke="var(--color-border)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M75 35 Q77 28 75 21"
        stroke="var(--color-border)"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HistoryFeed({ initialData }: HistoryFeedProps) {
  const [recipes, setRecipes] = useState<Recipe[]>(initialData.recipes);
  const [page, setPage] = useState(initialData.page);
  const [total, setTotal] = useState(initialData.total);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const hasMore = recipes.length < total;

  async function loadMore() {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const nextPage = page + 1;
      const data = await api.getRecipeHistory(nextPage, 20);
      setRecipes((prev) => [...prev, ...data.recipes]);
      setPage(nextPage);
      setTotal(data.total);
    } catch {
      // silent fail — user can scroll again
    } finally {
      setLoading(false);
    }
  }

  // Infinite scroll observer
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMore && !loading) {
          void loadMore();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, loading]);

  if (recipes.length === 0 && !loading) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: "80px",
          gap: "16px",
        }}
      >
        <EmptyBowlSvg />
        <p
          className="text-body"
          style={{
            color: "var(--color-text-tertiary)",
            textAlign: "center",
          }}
        >
          Your recipe history will appear here.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {recipes.map((recipe) => (
          <HistoryCard key={recipe.id} recipe={recipe} />
        ))}
      </div>

      {/* Scroll sentinel */}
      <div ref={sentinelRef} style={{ height: "1px" }} />

      {loading && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <Spinner size={24} />
        </div>
      )}
    </div>
  );
}

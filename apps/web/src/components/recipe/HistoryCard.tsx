"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Share2 } from "lucide-react";
import { DietaryPills } from "./DietaryPills";
import { timeAgo } from "@/src/lib/timeAgo";
import type { Recipe } from "@/src/types";

interface HistoryCardProps {
  recipe: Recipe;
}

export function HistoryCard({ recipe }: HistoryCardProps) {
  const [hovered, setHovered] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/r/${recipe.shareSlug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Link
      href={`/r/${recipe.shareSlug}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          backgroundColor: "var(--color-surface)",
          border: `1px solid ${hovered ? "#3E3C38" : "var(--color-border)"}`,
          borderRadius: "var(--radius-md)",
          padding: "16px",
          display: "flex",
          gap: "16px",
          alignItems: "flex-start",
          transition: `border-color var(--duration-default)`,
        }}
      >
        {/* Thumbnail */}
        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "var(--radius-md)",
            overflow: "hidden",
            flexShrink: 0,
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "var(--color-surface-raised)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              className="text-label"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              {recipe.dishName.slice(0, 2)}
            </span>
          </div>
          {/* Vignette overlay */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(to top, rgba(0,0,0,0.35), transparent)",
              zIndex: 1,
            }}
          />
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3
            className="text-h3"
            style={{
              color: "var(--color-text-primary)",
              marginBottom: "2px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {recipe.dishName}
          </h3>
          {recipe.animeSource && (
            <p
              className="text-small"
              style={{
                color: "var(--color-text-tertiary)",
                fontStyle: "italic",
                marginBottom: "8px",
              }}
            >
              {recipe.animeSource}
            </p>
          )}
          <div style={{ marginBottom: "8px" }}>
            <DietaryPills flags={recipe.dietaryFlags} />
          </div>
          <span
            className="text-small"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            {timeAgo(recipe.createdAt)}
          </span>
        </div>

        {/* Share button */}
        <button
          onClick={handleShare}
          aria-label={copied ? "Link copied" : "Copy share link"}
          style={{
            flexShrink: 0,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: copied ? "var(--color-success)" : "var(--color-text-tertiary)",
            padding: "4px",
            borderRadius: "4px",
            transition: "color var(--duration-micro)",
          }}
        >
          <Share2 size={16} aria-hidden="true" />
        </button>
      </div>
    </Link>
  );
}

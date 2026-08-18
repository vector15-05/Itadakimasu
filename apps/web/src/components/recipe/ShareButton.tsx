"use client";

import { useState } from "react";
import { Share2, Check } from "lucide-react";
import { Button } from "@/src/components/ui/Button";

interface ShareButtonProps {
  shareSlug: string;
}

export function ShareButton({ shareSlug }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = `${window.location.origin}/r/${shareSlug}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleShare}
      aria-label={copied ? "Link copied!" : "Copy share link"}
    >
      {copied ? (
        <Check size={16} aria-hidden="true" style={{ color: "var(--color-success)" }} />
      ) : (
        <Share2 size={16} aria-hidden="true" />
      )}
      {copied ? "Copied!" : "Share"}
    </Button>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/src/lib/auth-client";

export function NavLogout() {
  const router = useRouter();

  async function handleLogout() {
    await signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      aria-label="Sign out"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: "32px",
        height: "32px",
        borderRadius: "8px",
        border: "none",
        backgroundColor: "transparent",
        color: "var(--color-text-tertiary)",
        cursor: "pointer",
        transitionProperty: "color",
        transitionDuration: "var(--duration-micro)",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = "var(--color-error)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = "var(--color-text-tertiary)"; }}
    >
      <LogOut size={16} aria-hidden="true" />
    </button>
  );
}

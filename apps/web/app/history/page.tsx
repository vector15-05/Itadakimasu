import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "@/src/lib/auth-server";
import { HistoryFeed } from "@/src/components/recipe/HistoryFeed";
import { api } from "@/src/lib/api";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Recipe History — Itadakimasu",
};

export default async function HistoryPage() {
  const session = await getServerSession(await headers());
  if (!session) {
    redirect("/auth/login");
  }

  // Fetch first page server-side
  let initialData;
  try {
    initialData = await api.getRecipeHistory(1, 20);
  } catch {
    initialData = { recipes: [], total: 0, page: 1, limit: 20 };
  }

  return (
    <div style={{ paddingTop: "32px", paddingBottom: "64px" }}>
      <h1
        className="text-h1"
        style={{
          color: "var(--color-text-primary)",
          marginBottom: "24px",
        }}
      >
        Recipe History
      </h1>
      <HistoryFeed initialData={initialData} />
    </div>
  );
}

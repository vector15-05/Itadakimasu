import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { api, ApiError } from "@/src/lib/api";
import { RecipeView } from "@/src/components/recipe/RecipeView";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const recipe = await api.getPublicRecipe(slug);
    return {
      title: `${recipe.dishName} — Itadakimasu`,
      description: `Authentic recipe for ${recipe.dishName}${recipe.animeSource ? ` as seen in ${recipe.animeSource}` : ""}.`,
      openGraph: {
        title: `${recipe.dishName} — Itadakimasu`,
        description: `Authentic recipe for ${recipe.dishName}${recipe.animeSource ? ` as seen in ${recipe.animeSource}` : ""}.`,
        type: "website",
        images: [{ url: "/og-default.png", width: 1200, height: 630 }],
      },
    };
  } catch {
    return { title: "Recipe — Itadakimasu" };
  }
}

export default async function PublicRecipePage({ params }: PageProps) {
  const { slug } = await params;

  let recipe;
  try {
    recipe = await api.getPublicRecipe(slug);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  return (
    <>
      {/* Public banner */}
      <div
        style={{
          position: "fixed",
          top: "56px",
          left: 0,
          right: 0,
          zIndex: 39,
          height: "44px",
          backgroundColor: "var(--color-orange-muted)",
          borderBottom: "1px solid rgba(232,105,60,0.3)",
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          justifyContent: "space-between",
        }}
      >
        <span
          className="text-small"
          style={{ color: "var(--color-orange-text)" }}
        >
          Made with Itadakimasu
        </span>
        <Link
          href="/"
          style={{
            backgroundColor: "var(--color-orange)",
            color: "var(--color-orange-text)",
            borderRadius: "8px",
            padding: "0 12px",
            height: "28px",
            display: "inline-flex",
            alignItems: "center",
            textDecoration: "none",
            fontSize: "13px",
            fontWeight: 500,
          }}
        >
          Identify your own dish →
        </Link>
      </div>

      {/* Extra spacer for the banner */}
      <div style={{ height: "44px" }} aria-hidden="true" />

      <RecipeView recipe={recipe} />
    </>
  );
}

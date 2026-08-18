import { betterAuth } from "better-auth";

// Minimal server-side auth instance used only for session reads in server components.
// Configured to point at the API server — does NOT manage its own DB.
// We use the HTTP client approach: fetch the session from the API.
export async function getServerSession(
  headers: Headers
): Promise<{ user: { id: string; email: string; name?: string | null } } | null> {
  const apiUrl = process.env["NEXT_PUBLIC_API_URL"];
  if (!apiUrl) return null;

  try {
    const res = await fetch(`${apiUrl}/api/auth/get-session`, {
      headers: {
        cookie: headers.get("cookie") ?? "",
      },
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      user?: { id: string; email: string; name?: string | null };
    };

    return data.user ? { user: data.user } : null;
  } catch {
    return null;
  }
}

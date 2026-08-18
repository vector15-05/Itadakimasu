import { env } from "./env";
import type { Recipe } from "@/src/types";

export interface JobHandlers {
  onComplete: (recipe: Recipe) => void;
  onError: (reason: string) => void;
}

export function subscribeToJob(
  jobId: string,
  handlers: JobHandlers
): () => void {
  const url = `${env.NEXT_PUBLIC_API_URL}/api/recipes/sse/${jobId}`;
  const es = new EventSource(url, { withCredentials: true });

  es.addEventListener("recipe:complete", (ev) => {
    try {
      const recipe = JSON.parse(ev.data) as Recipe;
      handlers.onComplete(recipe);
    } catch {
      handlers.onError("Failed to parse recipe data.");
    }
    es.close();
  });

  es.addEventListener("recipe:error", (ev) => {
    try {
      const parsed = JSON.parse(ev.data) as { reason?: string };
      handlers.onError(parsed.reason ?? "Unknown error");
    } catch {
      handlers.onError("Unknown error");
    }
    es.close();
  });

  es.addEventListener("error", () => {
    handlers.onError("Connection lost. Please try again.");
    es.close();
  });

  return () => es.close();
}

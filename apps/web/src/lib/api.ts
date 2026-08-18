import { env } from "./env";
import type {
  HistoryResponse,
  PublicRecipeResponse,
  SubstituteResponse,
} from "@/src/types";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const BASE = env.NEXT_PUBLIC_API_URL;

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    credentials: "include",
    ...init,
  });

  if (!res.ok) {
    let code: string | undefined;
    let message = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { error?: string; code?: string };
      message = body.error ?? message;
      code = body.code;
    } catch {
      // ignore parse failures
    }
    throw new ApiError(message, res.status, code);
  }

  return res.json() as Promise<T>;
}

export const api = {
  async presignUpload(
    filename: string,
    contentType: string
  ): Promise<{ uploadUrl: string; s3Key: string }> {
    return request("/api/upload/presign", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename, contentType }),
    });
  },

  async uploadToS3(uploadUrl: string, file: File): Promise<void> {
    const res = await fetch(uploadUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
    });
    if (!res.ok) {
      throw new ApiError(`S3 upload failed: HTTP ${res.status}`, res.status);
    }
  },

  async createRecipeJob(s3Key: string): Promise<{ jobId: string }> {
    return request("/api/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ s3Key }),
    });
  },

  async getRecipeHistory(
    page = 1,
    limit = 20
  ): Promise<HistoryResponse> {
    return request(
      `/api/recipes?page=${page}&limit=${limit}`
    );
  },

  async getPublicRecipe(slug: string): Promise<PublicRecipeResponse> {
    return request(`/api/r/${slug}`);
  },

  async getSubstitutes(ingredient: string): Promise<SubstituteResponse> {
    const params = new URLSearchParams({ ingredient });
    return request(`/api/substitute?${params.toString()}`);
  },
};

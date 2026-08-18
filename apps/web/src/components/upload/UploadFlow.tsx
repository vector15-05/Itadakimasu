"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Image from "next/image";
import { Upload, AlertCircle } from "lucide-react";
import { api, ApiError } from "@/src/lib/api";
import { subscribeToJob } from "@/src/lib/sse";
import { Button } from "@/src/components/ui/Button";
import { RecipeView } from "@/src/components/recipe/RecipeView";
import type { Recipe } from "@/src/types";

type FlowState = "idle" | "uploading" | "processing" | "done" | "error";

const PROCESSING_MESSAGES = [
  "Identifying dish…",
  "Generating recipe…",
  "Almost done…",
] as const;

const EXAMPLE_IMAGES = [
  { src: "/examples/ramen.jpg", alt: "Ramen bowl" },
  { src: "/examples/tamagoyaki.jpg", alt: "Tamagoyaki roll" },
  { src: "/examples/onigiri.jpg", alt: "Onigiri rice ball" },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export function UploadFlow() {
  const [state, setState] = useState<FlowState>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [errorReason, setErrorReason] = useState<string | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [processingLabel, setProcessingLabel] = useState(PROCESSING_MESSAGES[0]);
  const [statusAnnouncement, setStatusAnnouncement] = useState("");

  const inputRef = useRef<HTMLInputElement>(null);
  const cleanupSse = useRef<(() => void) | null>(null);

  // Processing status cycling
  useEffect(() => {
    if (state !== "processing") return;
    const t1 = setTimeout(() => { setProcessingLabel(PROCESSING_MESSAGES[1]); setStatusAnnouncement(PROCESSING_MESSAGES[1] ?? ""); }, 5000);
    const t2 = setTimeout(() => { setProcessingLabel(PROCESSING_MESSAGES[2]); setStatusAnnouncement(PROCESSING_MESSAGES[2] ?? ""); }, 12000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [state]);

  function handleFile(f: File) {
    setSizeError(null);
    if (!ACCEPTED_TYPES.includes(f.type)) {
      setSizeError("Please upload a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (f.size > MAX_FILE_SIZE) {
      setSizeError("File exceeds 10MB limit. Please choose a smaller image.");
      return;
    }
    const url = URL.createObjectURL(f);
    setFile(f);
    setPreviewUrl(url);
    void startUpload(f);
  }

  async function startUpload(f: File) {
    setState("uploading");
    setStatusAnnouncement("Uploading image…");
    try {
      const { uploadUrl, s3Key } = await api.presignUpload(f.name, f.type);
      await api.uploadToS3(uploadUrl, f);
      const { jobId } = await api.createRecipeJob(s3Key);
      setStatusAnnouncement("Identifying dish…");
      setState("processing");
      setProcessingLabel(PROCESSING_MESSAGES[0]);

      const cleanup = subscribeToJob(jobId, {
        onComplete: (r) => {
          setRecipe(r);
          setState("done");
          setStatusAnnouncement("Recipe ready!");
          cleanupSse.current = null;
        },
        onError: (reason) => {
          setErrorReason(reason);
          setState("error");
          setStatusAnnouncement("Error processing image.");
          cleanupSse.current = null;
        },
      });
      cleanupSse.current = cleanup;
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setErrorReason(err.message.includes("NOT_FOOD") ? "NOT_FOOD" : err.message);
      } else {
        setErrorReason(null);
      }
      setState("error");
      setStatusAnnouncement("Error processing image.");
    }
  }

  function resetFlow() {
    cleanupSse.current?.();
    cleanupSse.current = null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setState("idle");
    setFile(null);
    setPreviewUrl(null);
    setSizeError(null);
    setErrorReason(null);
    setRecipe(null);
    setStatusAnnouncement("");
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback(() => { setIsDragOver(false); }, []);

  if (state === "done" && recipe) {
    return (
      <div className="animate-fade-up">
        <RecipeView recipe={recipe} />
      </div>
    );
  }

  if (state === "idle") {
    return (
      <div style={{ paddingTop: "40px", paddingBottom: "40px" }}>
        {/* Heading */}
        <h1
          className="text-display"
          style={{
            color: "var(--color-text-primary)",
            textAlign: "center",
            marginBottom: "32px",
          }}
        >
          What are you craving?
        </h1>

        {/* Dropzone */}
        <div
          role="button"
          tabIndex={0}
          aria-label="Upload anime food image"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") inputRef.current?.click(); }}
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          style={{
            minHeight: "50vh",
            border: isDragOver
              ? "2px solid var(--color-orange)"
              : "2px dashed var(--color-border)",
            borderRadius: "var(--radius-lg)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            cursor: "pointer",
            transition: "border-color var(--duration-micro)",
            backgroundColor: isDragOver ? "rgba(232,105,60,0.04)" : "transparent",
          }}
        >
          <Upload
            size={32}
            aria-hidden="true"
            style={{ color: "var(--color-text-tertiary)" }}
          />
          <p
            className="text-small"
            style={{ color: "var(--color-text-secondary)", textAlign: "center" }}
          >
            Drop an anime food screenshot here
            <br />
            or click to browse
          </p>
          <p
            className="text-label"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            JPEG · PNG · WebP · GIF · up to 10MB
          </p>
        </div>

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
          aria-hidden="true"
        />

        {sizeError && (
          <p
            className="text-small"
            style={{ color: "var(--color-error)", marginTop: "12px", textAlign: "center" }}
            role="alert"
          >
            {sizeError}
          </p>
        )}

        {/* Example thumbnails */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "12px",
            marginTop: "24px",
          }}
          aria-hidden="true"
        >
          {EXAMPLE_IMAGES.map((img) => (
            <div
              key={img.src}
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "var(--radius-md)",
                overflow: "hidden",
                flexShrink: 0,
              }}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={80}
                height={80}
                style={{ objectFit: "cover", width: "100%", height: "100%" }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (state === "error") {
    const isNotFood = errorReason === "NOT_FOOD";
    return (
      <div
        style={{
          paddingTop: "40px",
          display: "flex",
          justifyContent: "center",
        }}
      >
        {/* Aria live for SSE status */}
        <div className="sr-only" aria-live="polite">{statusAnnouncement}</div>

        <div
          style={{
            backgroundColor: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: "var(--radius-md)",
            padding: "32px",
            textAlign: "center",
            maxWidth: "420px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <AlertCircle
            size={24}
            aria-hidden="true"
            style={{ color: "var(--color-error)" }}
          />
          <h2 className="text-h3" style={{ color: "var(--color-text-primary)" }}>
            Couldn&apos;t process this image
          </h2>
          <p className="text-body" style={{ color: "var(--color-text-secondary)" }}>
            {isNotFood
              ? "This doesn't look like an anime food scene. Try a clearer screenshot of a dish."
              : "Something went wrong. Please try again."}
          </p>
          <Button variant="ghost" onClick={resetFlow}>
            Try another image
          </Button>
        </div>
      </div>
    );
  }

  // uploading | processing
  const label =
    state === "uploading" ? "Uploading image…" : processingLabel;

  return (
    <div style={{ paddingTop: "40px" }}>
      {/* Aria live for SSE status */}
      <div className="sr-only" aria-live="polite">{statusAnnouncement}</div>

      <div
        style={{
          backgroundColor: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-md)",
          padding: "24px",
        }}
      >
        {/* Thumbnail */}
        {previewUrl && (
          <div
            style={{
              width: "200px",
              aspectRatio: "4/3",
              borderRadius: "var(--radius-md)",
              overflow: "hidden",
              position: "relative",
              marginBottom: "20px",
            }}
          >
            <Image
              src={previewUrl}
              alt="Selected image preview"
              fill
              style={{ objectFit: "cover" }}
            />
            {/* Vignette */}
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to top, rgba(0,0,0,0.35), transparent)",
              }}
            />
          </div>
        )}

        {/* Progress bar */}
        <div
          style={{
            height: "2px",
            backgroundColor: "var(--color-border)",
            borderRadius: "2px",
            overflow: "hidden",
            position: "relative",
            marginBottom: "12px",
          }}
          role="progressbar"
          aria-valuetext={label ?? undefined}
          aria-label="Processing progress"
        >
          <div
            className="animate-progress-sweep"
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              backgroundColor: "var(--color-orange)",
              borderRadius: "2px",
              width: "40%",
            }}
          />
        </div>

        {/* Status text */}
        <p
          className="text-small"
          style={{ color: "var(--color-text-secondary)" }}
        >
          {label}
        </p>
      </div>
    </div>
  );
}

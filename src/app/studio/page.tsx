import { notFound } from "next/navigation";
import { Suspense } from "react";
import { StudioClient } from "./studio-client";

/** Development-only render studio used by scripts/render-assets.mjs to produce catalogue imagery. */
export default function StudioPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <StudioClient />
    </Suspense>
  );
}

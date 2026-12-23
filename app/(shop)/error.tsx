"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/common/status-page";

/** A shop page threw while rendering. The header and footer stay; only the page area is replaced. */
export default function ShopError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[shop] page error", error);
  }, [error]);
  return <StatusPage kind="error" onRetry={reset} digest={error.digest} />;
}

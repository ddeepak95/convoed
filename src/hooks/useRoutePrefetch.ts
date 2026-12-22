"use client";

import { useCallback, useEffect, useRef } from "react";
import { useTrackedRouter } from "@/hooks/useTrackedRouter";

type Connection = { saveData?: boolean; effectiveType?: string };

export function allowPrefetch(connection?: Connection) {
  return !connection?.saveData && !["slow-2g", "2g", "3g"].includes(connection?.effectiveType ?? "");
}

export function useRoutePrefetch(href?: string, idle = false) {
  const router = useTrackedRouter();
  const warmed = useRef<{ href: string; until: number } | null>(null);
  const prefetch = useCallback(() => {
    if (!href || document.hidden || !navigator.onLine) return;
    if (warmed.current?.href === href && warmed.current.until > Date.now()) return;
    const { connection } = navigator as Navigator & { connection?: Connection };
    if (!allowPrefetch(connection)) return;
    warmed.current = { href, until: Date.now() + 30_000 };
    router.prefetch(href);
  }, [href, router]);

  useEffect(() => {
    if (!idle || !href) return;
    let task: number | undefined;
    const timer = window.setTimeout(() => {
      if (window.requestIdleCallback) task = window.requestIdleCallback(prefetch);
      else prefetch();
    }, 1200);
    return () => {
      window.clearTimeout(timer);
      if (task !== undefined) window.cancelIdleCallback(task);
    };
  }, [href, idle, prefetch]);

  return prefetch;
}

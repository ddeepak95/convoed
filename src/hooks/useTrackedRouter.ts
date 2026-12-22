"use client";

import { createContext, useContext, useMemo, type TransitionStartFunction } from "react";
import { useRouter } from "next/navigation";

export const NavigationContext = createContext<TransitionStartFunction | null>(null);

type NextRouter = ReturnType<typeof useRouter>;
type NavigateOptions = Parameters<NextRouter["push"]>[1];

export interface TrackedRouter {
  push: (href: string, options?: NavigateOptions) => void;
  replace: (href: string, options?: NavigateOptions) => void;
  back: () => void;
  forward: () => void;
  refresh: () => void;
  prefetch: NextRouter["prefetch"];
}

export function useTrackedRouter(): TrackedRouter {
  const router = useRouter();
  const startTransition = useContext(NavigationContext);
  if (!startTransition) throw new Error("Missing NavigationProvider");

  return useMemo<TrackedRouter>(
    () => ({
      push: (href, options) =>
        startTransition(() => {
          router.push(href, options);
        }),
      replace: (href, options) =>
        startTransition(() => {
          router.replace(href, options);
        }),
      back: () =>
        startTransition(() => {
          router.back();
        }),
      forward: () =>
        startTransition(() => {
          router.forward();
        }),
      refresh: () =>
        startTransition(() => {
          router.refresh();
        }),
      prefetch: router.prefetch.bind(router),
    }),
    [router, startTransition]
  );
}

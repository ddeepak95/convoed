"use client";

import { useTransition, type ReactNode } from "react";
import { NavigationContext } from "@/hooks/useTrackedRouter";

// Keep the transition alive when the originating link or dropdown unmounts.
export function NavigationProvider({ children }: { children: ReactNode }) {
  const [pending, startTransition] = useTransition();
  return (
    <NavigationContext.Provider value={startTransition}>
      {pending && (
        <div
          role="progressbar"
          aria-label="Loading page"
          className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-1 bg-primary/20"
        >
          <div className="navigation-progress h-full bg-primary" />
        </div>
      )}
      {children}
    </NavigationContext.Provider>
  );
}

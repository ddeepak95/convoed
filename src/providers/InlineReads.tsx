"use client";

import { createContext, type ReactNode } from "react";

// Pages with their own read placeholders keep their navigation usable.
export const InlineReadsContext = createContext(false);

export function InlineReads({ children }: { children: ReactNode }) {
  return <InlineReadsContext.Provider value={true}>{children}</InlineReadsContext.Provider>;
}

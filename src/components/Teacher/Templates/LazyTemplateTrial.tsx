"use client";

import dynamic from "next/dynamic";

export const TemplateTrial = dynamic(
  () => import("@/components/Platform/Templates/TemplateTrial").then((mod) => mod.TemplateTrial),
  { loading: () => <div role="status">Loading template...</div> },
);

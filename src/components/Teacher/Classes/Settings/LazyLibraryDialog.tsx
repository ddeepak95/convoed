"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";

const Library = dynamic(() => import("./AddFromLibraryDialog"), {
  loading: () => <div role="status">Loading library...</div>,
});

export default function LazyLibraryDialog(props: ComponentProps<typeof Library>) {
  return props.open ? <Library {...props} /> : null;
}

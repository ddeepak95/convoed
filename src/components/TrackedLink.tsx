"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useRoutePrefetch } from "@/hooks/useRoutePrefetch";
import { useTrackedRouter } from "@/hooks/useTrackedRouter";

type Props = Omit<ComponentProps<typeof Link>, "href" | "as" | "onNavigate"> & {
  href: string;
  warmOnIdle?: boolean;
};

// Next handles prefetching, modified clicks, downloads and external links.
// Only take over when Next has selected a client-side navigation.
export default function TrackedLink({ href, replace, scroll, warmOnIdle, ...props }: Props) {
  const router = useTrackedRouter();
  const warm = useRoutePrefetch(warmOnIdle ? href : undefined, warmOnIdle);
  return (
    <Link
      {...props}
      href={href}
      prefetch={warmOnIdle ? false : props.prefetch}
      onMouseEnter={(event) => {
        props.onMouseEnter?.(event);
        if (warmOnIdle) warm();
      }}
      onFocus={(event) => {
        props.onFocus?.(event);
        if (warmOnIdle) warm();
      }}
      replace={replace}
      scroll={scroll}
      onNavigate={(event) => {
        event.preventDefault();
        const navigate = replace ? router.replace : router.push;
        navigate(href, { scroll });
      }}
    />
  );
}

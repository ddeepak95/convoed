import { useContext } from "react";
import { InlineReadsContext } from "@/providers/InlineReads";
import { unstable_serialize, useSWRConfig, type Middleware } from "swr";
import { increment, decrement } from "./busyStore";

// Cached views stay usable while SWR revalidates. Track initial reads only.
export const trackInFlight: Middleware = (useSWRNext) => {
  return function useTrackedSWR(key, fetcher, config) {
    const { cache } = useSWRConfig();
    const inline = useContext(InlineReadsContext);
    const wrapped =
      fetcher === null
        ? null
        : // eslint-disable-next-line @typescript-eslint/no-explicit-any
          async (...args: any[]) => {
            if (inline || cache.get(unstable_serialize(args[0]))?.data !== undefined) {
              return fetcher(...args);
            }
            increment();
            try {
              return await fetcher(...args);
            } finally {
              decrement();
            }
          };
    return useSWRNext(key, wrapped, config);
  };
};

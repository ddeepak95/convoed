# Immediate hands-free reconnect

A suspended tab can lose its provider connection and fail to deliver the usage report that releases the two-minute attempt lease. Recover without waiting for expiry.

- Retain an outstanding lease and usage totals for the originating attempt. Retry settlement before reopening. Use the existing authenticated, lease-scoped API with idempotent invocation accounting and conditional deletion. Preserve exclusion for another live connection.
- Keep active ownership in memory. Save pending cleanup in tab session storage on page exit or failed delivery. Never persist provider tokens, audio or transcript text there.
- Bound network waits for heartbeat and cleanup, ignore stale heartbeat errors and check connection health on return. Restore from server history when a provider resume handle is unavailable.
- Verify immediate reconnect, dropped cleanup, stale requests and other-tab exclusion with mocked network tests. Real device sleep/wake remains a developer flow check.

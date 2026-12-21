# AI integration

Use this guide when changing AI settings, provider access or usage tracking.

- Use the catalog at platform, institution and class scopes. Provider activations and function bindings live in `ai_provider_activations` and `ai_function_bindings`. Respect policy locks in `ai_institution_settings`.
- Use [`useAiCatalogSettings`](../../src/hooks/swr/useAiCatalogSettings.ts) and [`useInstitutionAiPolicy`](../../src/hooks/swr/useInstitutionAiPolicy.ts) for settings UI.
- Route calls through the [metered gateway](../../src/lib/ai/gateway/index.ts) with the appropriate `appFunctionKey`. Keep provider clients and credentials inside the gateway. Class context uses [catalog resolution](../../src/lib/ai/catalog/resolveRuntime.ts). Environment fallback applies only without class context.
- Usage metering records `ai_invocations` independently of `AI_INVOCATION_LOGGING_ENABLED`. That flag controls [debug payload capture](../guides/development-setup.md#reviewing-ai-requests-and-responses-locally). Keep raw payloads private.
- Use the model's `sttDelivery` for speech recognition. Route live audio through the [metered streaming client](../../src/lib/ai/gateway/speech.ts) and [WebSocket route](../../src/app/api/multimodal/transcribe/stream/route.ts). Use one transcription per recording even with language support. Test with `npm run check:commit -- live-stt`.

Follow [Adding a new AI feature](../guides/adding-ai-usage.md). Run `npm run validate:ai-metering` and verify the intended scope and policy locks for changed bindings.

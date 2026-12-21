# App-wide locales

Use the [locale registry](../../src/lib/locales/) for language selection and display.

- Import `APP_LOCALES`, `getLocaleLabel` and `toProviderLanguageCode` from `@/lib/locales`.
- Store canonical BCP-47 tags. Convert tags at provider boundaries and use registry labels in the UI.
- Keep the [legacy language list](../../src/utils/supportedLanguages.ts) for existing callers that require the older shape. Add new locales to the [registry](../../src/lib/locales/registry.ts).

Run `npm run validate:locales` as part of [final verification](testing.md). The developer checks that selectors display the expected label and retain the selected tag.

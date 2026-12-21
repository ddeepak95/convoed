# Database changes

Use this guide for Supabase setup, schema changes and permission functions.

- Follow [local setup](../../LOCAL_SUPABASE.md). Run `npm run setup:local` to apply pending migrations and add missing fixtures. `npm run reset:local` destroys local data, including Auth users. Back up work before resetting. Never load local fixtures into a hosted database.
- Use [supabase/migrations](../../supabase/migrations/) as the only schema history. Create a new migration with `npx supabase migration new <name>`. Keep applied migrations intact. Reserve cloud schema pulls for reconciling a known discrepancy.
- Qualify table and function references with their schemas in privileged SQL. Set a safe `search_path` and check [authorization](authorization.md). A caller with an empty search path can break helpers that rely on unqualified table names.
- Apply changes with `npx supabase migration up --local`. Add regression coverage in [supabase/tests](../../supabase/tests/) and run `npx supabase test db --local`. Exercise RLS as the authenticated caller, including nested function calls.
- Commit migrations with the corresponding application changes. Follow [deployment](deployment.md) for production.

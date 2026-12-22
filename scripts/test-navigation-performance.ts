import assert from "node:assert/strict";
import test from "node:test";
import { institutionView } from "../src/lib/institutionNavigation";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SWRConfig, unstable_serialize, type SWRHook } from "swr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { listAvailableTemplatesForClass } from "../src/lib/queries/activityTemplates";
import { trackInFlight } from "../src/lib/swr/middleware";
import { getContentItemsByClass } from "../src/lib/queries/contentItems";
import { classTabQuery, groupQuery, resolveGroupId } from "../src/lib/classNavigation";
import { allowPrefetch } from "../src/hooks/useRoutePrefetch";
import { InlineReads } from "../src/providers/InlineReads";
import { getInFlightCount } from "../src/lib/swr/busyStore";

test("initial reads block until settled, cached refreshes remain interactive", async () => {
  const key = ["templates", "test"];
  let run!: (key: string[]) => Promise<void>;
  const cache = new Map();
  const useTracked = trackInFlight(((_key: unknown, fetcher: typeof run) => {
    run = fetcher;
    return {};
  }) as unknown as SWRHook);
  function Probe() {
    useTracked(key, async () => { throw new Error("offline"); }, {});
    return null;
  }
  renderToStaticMarkup(createElement(SWRConfig, { value: { provider: () => cache } }, createElement(Probe)));
  const initial = run(key);
  assert.equal(getInFlightCount(), 1);
  await assert.rejects(initial, /offline/);
  assert.equal(getInFlightCount(), 0);
  cache.set(unstable_serialize(key), { data: [] });
  const refresh = run(key);
  assert.equal(getInFlightCount(), 0);
  await assert.rejects(refresh, /offline/);
  cache.delete(unstable_serialize(key));
  renderToStaticMarkup(createElement(InlineReads, null, createElement(Probe)));
  const inline = run(key);
  assert.equal(getInFlightCount(), 0);
  await assert.rejects(inline, /offline/);
});

test("resolved institution skips one read and preserves class override precedence", async () => {
  for (const institution of [undefined, null, "school"]) {
    const tables: string[] = [];
    const client = {
      from(table: string) {
        tables.push(table);
        return {
          select() { return this; },
          neq() { return this; },
          eq(column: string, value: string) {
            if (column !== "scope_id") return this;
            return { data: [{ template_id: "system", enabled: value === "class" }] };
          },
          maybeSingle() { return { data: { institution_id: "school" } }; },
          or(filter: string) {
            assert.equal(filter.includes("institution_id.eq.school"), institution !== null);
            return { data: [{ id: "system", owner_scope: "system", default_listed: false }] };
          },
        };
      },
    } as unknown as SupabaseClient;
    const result = await listAvailableTemplatesForClass("class", client, institution);
    assert.deepEqual(result.map(row => row.id), ["system"]);
    assert.equal(tables.includes("classes"), institution === undefined);
    assert.equal(tables.length, institution === undefined ? 4 : institution === null ? 2 : 3);
  }
});

test("class tabs preserve unrelated parameters and select a valid group", () => {
  const groups = [{ id: "one" }, { id: "two" }];
  assert.equal(resolveGroupId(groups, null), "one");
  assert.equal(resolveGroupId(groups, "gone"), "one");
  assert.equal(resolveGroupId(groups, "two"), "two");
  assert.equal(resolveGroupId([], null), null);
  const query = classTabQuery("from=platform&studentsTab=analytics&groupId=gone", "content", "two");
  assert.equal(query, "tab=content&groupId=two&from=platform");
  assert.equal(classTabQuery(query, "content", "two"), query);
  const students = classTabQuery(query, "students");
  assert.equal(students, "tab=students&from=platform");
  assert.equal(groupQuery(students, "one"), null);
  assert.equal(groupQuery(students + "&studentsTab=analytics", "two"), null);
  assert.equal(groupQuery("?from=platform", "two"), query);
  assert.equal(classTabQuery(students, "content", "two"), query);
});

test("avoid prefetching on constrained connections", () => {
  assert.equal(allowPrefetch(), true);
  assert.equal(allowPrefetch({ saveData: true }), false);
  assert.equal(allowPrefetch({ effectiveType: "3g" }), false);
  assert.equal(allowPrefetch({ effectiveType: "4g" }), true);
});

test("class content includes placements beyond the local API row limit", async () => {
  const pages: number[][] = [];
  const rows = Array.from({ length: 1002 }, (_, id) => ({ id: String(id) }));
  const client = {
    from(table: string) {
      assert.equal(table, "content_items");
      return {
        select() { return this; },
        eq() { return this; },
        in() { return this; },
        order() { return this; },
        range(start: number, end: number) {
          pages.push([start, end]);
          return { data: rows.slice(start, end + 1) };
        },
      };
    },
  } as unknown as SupabaseClient;
  assert.deepEqual(await getContentItemsByClass("class", client), rows);
  assert.deepEqual(pages, [[0, 999], [1000, 1999]]);
});

test("institution requests only select the visible view even with a retained settings tab", () => {
  for (const [tab, settings, expected] of [
    [undefined, undefined, "general"],
    ["settings", ["ai", "general"], "ai"],
    [["classes", "analytics"], "ai", "showClasses"],
    ["analytics", "ai", "analytics"],
    ["unknown", "unknown", "general"],
  ] as const) {
    const view = institutionView(typeof tab === "object" ? [...tab] : tab,
      typeof settings === "object" ? [...settings] : settings);
    assert.deepEqual(Object.entries(view).filter(([, shown]) => shown).map(([name]) => name), [expected]);
  }
});

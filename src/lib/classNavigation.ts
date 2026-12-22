export function resolveGroupId(groups: readonly { id: string }[], requested: string | null) {
  return groups.find(group => group.id === requested)?.id ?? groups[0]?.id ?? null;
}

export function classTabQuery(search: string, tab: "content" | "students", groupId?: string | null) {
  const current = new URLSearchParams(search);
  current.delete("tab");
  current.delete("groupId");
  if (tab === "content") current.delete("studentsTab");
  const next = new URLSearchParams({ tab });
  if (tab === "content" && groupId) next.set("groupId", groupId);
  current.forEach((value, key) => next.append(key, value));
  return next.toString();
}

// A group result can arrive after the teacher selected Students. Only the
// parent may select a tab. Group changes must never navigate back to Content.
export function groupQuery(search: string, groupId: string) {
  if (new URLSearchParams(search).get("tab") === "students") return null;
  return classTabQuery(search, "content", groupId);
}

function replaceQuery(query: string | null) {
  if (query && window.location.search !== "?" + query) {
    window.history.replaceState(null, "", "?" + query + window.location.hash);
  }
}

export function replaceClassTab(tab: "content" | "students", groupId?: string | null) {
  replaceQuery(classTabQuery(window.location.search, tab, groupId));
}

export function replaceClassGroup(groupId: string) {
  replaceQuery(groupQuery(window.location.search, groupId));
}

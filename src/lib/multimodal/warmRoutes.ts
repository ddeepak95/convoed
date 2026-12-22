// Keep route compilation off the Start path in next dev. Never send a learner payload.
const warmed = new Set<string>();

export function warmConversationRoutes(includeTranscription: boolean) {
  if (process.env.NODE_ENV !== "development") return;
  const routes = includeTranscription ? ["turn", "transcribe"] : ["turn"];
  for (const route of routes) {
    if (warmed.has(route)) continue;
    warmed.add(route);
    const start = performance.now();
    void fetch("/api/multimodal/" + route, { method: "HEAD", cache: "no-store" })
      .then(response => {
        if (!response.ok) warmed.delete(route);
        else console.debug("[speech timing] dev compilation warm-up (ms)", route, Math.round(performance.now() - start));
      })
      .catch(() => warmed.delete(route));
  }
}

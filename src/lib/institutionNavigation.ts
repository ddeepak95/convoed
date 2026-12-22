type QueryValue = string | string[] | undefined;

export function institutionView(tab: QueryValue, settingsTab: QueryValue) {
  const active = Array.isArray(tab) ? tab[0] : tab;
  const settings = Array.isArray(settingsTab) ? settingsTab[0] : settingsTab;
  const analytics = active === "analytics";
  const showClasses = active === "classes";
  const showSettings = !analytics && !showClasses;
  return {
    analytics,
    showClasses,
    ai: showSettings && settings === "ai",
    general: showSettings && settings !== "ai",
  };
}

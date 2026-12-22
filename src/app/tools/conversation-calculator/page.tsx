"use client";

import { useEffect } from "react";
import LandingNavbar from "@/components/Landing/LandingNavbar";
import ConversationCalculator from "@/components/Landing/ConversationCalculator";

export default function ConversationCalculatorPage() {
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.getAttribute("data-force-theme");
    html.setAttribute("data-force-theme", "light");
    return () => {
      if (previous === null) html.removeAttribute("data-force-theme");
      else html.setAttribute("data-force-theme", previous);
    };
  }, []);

  return (
    <div className="min-h-screen font-rubik">
      <LandingNavbar />
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-16">
        <h1 className="text-center text-4xl font-bold tracking-tight sm:text-5xl">
          Estimate your conversation costs
        </h1>
        <p className="mt-3 mb-8 text-center text-lg text-muted-foreground">
          Compare three ways to run the same activities with your class.
        </p>
        <ConversationCalculator syncUrl />
      </main>
    </div>
  );
}

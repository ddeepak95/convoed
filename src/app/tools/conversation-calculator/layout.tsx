import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conversation Cost Calculator",
  robots: { index: false },
};

export default function ConversationCalculatorLayout({ children }: { children: React.ReactNode }) {
  return children;
}

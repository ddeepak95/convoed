export const defaultInputs = { students: "60", conversations: "5", turns: "10" };
export const estimateNote =
  "Estimates are based on historical charges across ConvoEd’s AI features, such as template and activity creation, student–AI conversations, audio processing, question generation, suggested replies and evaluation. Actual usage may vary.";

const modes = [
  { key: "text", label: "Text-only conversation", rate: 6 },
  { key: "audio", label: "Non-realtime audio conversation", rate: 10 },
  { key: "live", label: "Realtime audio conversation", rate: 12 },
] as const;

// December 2026 metering snapshot. Keep hundredths until the class total.
const authoringHundredths = 342; // One shared template and one draft per activity.
const interactionHundredths = 423; // Optional actions averaged over all attempts.
const creditsPerPack = 7000;
const usdPerPack = 10;
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const formatCredits = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format;

export function estimateConversations(input: typeof defaultInputs) {
  const students = Number(input.students);
  const conversations = Number(input.conversations);
  const turns = Number(input.turns);
  if (![students, conversations, turns].every(n => Number.isSafeInteger(n) && n > 0)) return null;

  const count = students * conversations;
  const preparation = (1 + conversations) * authoringHundredths;
  const interactions = count * interactionHundredths;
  const extra = preparation + interactions;
  const maxRate = Math.max(...modes.map(mode => mode.rate));
  if (!Number.isSafeInteger(count * turns * maxRate * 100 + extra)) return null;

  return {
    students, count, turns,
    preparation: preparation / 100,
    interactions: interactions / 100,
    estimates: modes.map(({ key, label, rate }) => {
      const credits = count * turns * rate + Math.ceil(extra / 100);
      const total = credits * usdPerPack / creditsPerPack;
      const packs = Math.ceil(credits / creditsPerPack);
      return {
        key, label, credits,
        average: credits / count,
        price: dollars.format(total),
        purchasePrice: dollars.format(packs * usdPerPack),
        purchaseCredits: packs * creditsPerPack,
        perStudent: dollars.format(total / students),
      };
    }),
  };
}

import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { getClassAiAccessEnabled } from "@/lib/queries/aiClassSettings";
import { listWalletsForClass, type AiCreditWallet } from "@/lib/queries/aiCreditWallets";
import {
  getMonthlyUsageByModality,
  getWalletFundingHistory,
  type UsageBreakdownRow,
  type WalletFundingEntry,
} from "@/lib/queries/aiUsage";
import { spendModeForWallet } from "@/lib/ai/metering/spendMode";
import type { AiSpendMode } from "@/components/Settings/AiConfig/AiAccessAndLimitCard";

export interface ClassAiManagementData {
  hasWallet: boolean;
  wallets: AiCreditWallet[];
  classAccessEnabled?: boolean;
  platformWalletBalance?: number;
  platformWalletSpendMode?: AiSpendMode;
  usageBreakdown: UsageBreakdownRow[];
  fundingHistory: WalletFundingEntry[];
}

// Wallet presence determines tab visibility. Access and reports are tab-specific.
export async function getClassAiManagementData(
  supabase: SupabaseClient,
  input: { classId: string; institutionId: string; settingsTab?: string | string[] },
): Promise<ClassAiManagementData> {
  const tab = Array.isArray(input.settingsTab) ? input.settingsTab[0] : input.settingsTab;
  if (tab === "ai") {
    const [wallets, classAccessEnabled] = await Promise.all([
      listWalletsForClass(supabase, input.classId),
      getClassAiAccessEnabled(supabase, input.classId),
    ]);
    return {
      hasWallet: wallets.length > 0,
      wallets,
      classAccessEnabled,
      platformWalletBalance: wallets[0]?.balance ?? 0,
      platformWalletSpendMode: spendModeForWallet(wallets[0]),
      usageBreakdown: [],
      fundingHistory: [],
    };
  }

  const [wallet, usageBreakdown] = await Promise.all([
    supabase.from("ai_credit_wallets").select("id").eq("class_id", input.classId).limit(1).maybeSingle(),
    tab === "analytics" ? getMonthlyUsageByModality(supabase, {
      institutionId: input.institutionId,
      classId: input.classId,
    }) : [],
  ]);
  if (wallet.error) throw wallet.error;
  const fundingHistory = tab === "analytics" && wallet.data
    ? await getWalletFundingHistory(supabase, wallet.data.id)
    : [];
  return {
    hasWallet: !!wallet.data,
    wallets: [],
    usageBreakdown,
    fundingHistory,
  };
}

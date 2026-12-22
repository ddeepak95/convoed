import { institutionView } from "@/lib/institutionNavigation";
import { notFound } from "next/navigation";

import PageLayout from "@/components/PageLayout";
import InstitutionDetailView from "@/components/Platform/InstitutionDetailView";
import { requireSuperAdmin } from "@/lib/dal";
import {
  getInstitution,
  getUserEmailsByIds,
  listClassesInInstitution,
  listClassMoves,
  listInstitutionMembers,
  listInstitutions,
} from "@/lib/queries/institutions";
import { getInstitutionAiPolicy } from "@/lib/queries/aiInstitutionSettings";
import { getEffectiveSettingsForInstitution } from "@/lib/queries/settings";
import { getClassAiAccessEnabledMap } from "@/lib/queries/aiClassSettings";
import {
  getDefaultClassWalletSettings,
  listWalletsForInstitution,
} from "@/lib/queries/aiCreditWallets";
import {
  getMonthlyUsageByModality,
  getWalletFundingHistory,
} from "@/lib/queries/aiUsage";
import { listAppLogs } from "@/lib/queries/appLogs";
import { spendModeForWallet } from "@/lib/ai/metering/spendMode";

export const metadata = {
  title: "Institution",
};

function normalizeLevel(v?: string): "info" | "warn" | "error" | undefined {
  return v === "info" || v === "warn" || v === "error" ? v : undefined;
}

export default async function InstitutionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    ok?: string;
    error?: string;
    tab?: string | string[];
    settingsTab?: string | string[];
    level?: string;
    source?: string;
  }>;
}) {
  const { id } = await params;
  const { ok, error, level, source, tab, settingsTab } = await searchParams;
  const { analytics, showClasses, ai, general } = institutionView(tab, settingsTab);
  const { supabase } = await requireSuperAdmin();

  const institution = await getInstitution(supabase, id);
  if (!institution) notFound();

  const [
    members,
    classes,
    moves,
    allInstitutions,
    effectiveSettings,
    institutionPolicy,
    aiWallets,
    defaultClassWalletSettings,
    usageBreakdown,
    appLogs,
  ] = await Promise.all([
    general ? listInstitutionMembers(supabase, id) : [],
    showClasses || ai ? listClassesInInstitution(supabase, id) : [],
    showClasses ? listClassMoves(supabase, { institutionId: id, limit: 25 }) : [],
    listInstitutions(supabase),
    getEffectiveSettingsForInstitution(supabase, id),
    getInstitutionAiPolicy(supabase, id),
    ai || analytics ? listWalletsForInstitution(supabase, id) : [],
    getDefaultClassWalletSettings(supabase, id),
    analytics ? getMonthlyUsageByModality(supabase, { institutionId: id }) : [],
    analytics ? listAppLogs(supabase, {
      institutionId: id,
      level: normalizeLevel(level),
      source: source || undefined,
      limit: 20,
    }) : [],
  ]);

  const classAccessEnabled = ai ? await getClassAiAccessEnabledMap(
    supabase,
    classes.map((c) => c.id),
  ) : {};
  const platformWallet = aiWallets.find((w) => w.class_id === null);
  const fundingHistory = analytics && platformWallet
    ? await getWalletFundingHistory(supabase, platformWallet.id)
    : [];

  const memberIds = members.map((m) => m.user_id);
  const moverIds = moves.map((m) => m.moved_by);
  const allUserIds = Array.from(new Set([...memberIds, ...moverIds]));
  const userEmails = await getUserEmailsByIds(supabase, allUserIds);

  const userEmailEntries: Array<[string, string]> = Array.from(
    userEmails.entries(),
  );
  const institutionNameEntries: Array<[string, string]> = allInstitutions.map(
    (inst) => [inst.id, inst.name],
  );

  return (
    <PageLayout>
      <InstitutionDetailView
        institution={institution}
        members={members}
        classes={classes}
        moves={moves}
        userEmailEntries={userEmailEntries}
        institutionNameEntries={institutionNameEntries}
        viewerRole="super_admin"
        backHref="/platform"
        backLabel="Back to platform admin"
        effectiveSettings={effectiveSettings}
        institutionPolicy={institutionPolicy}
        classOverrideHrefBase={`/platform/institutions/${id}/classes`}
        notice={{ ok, error }}
        activityTemplatesManageHref={`/platform/institutions/${id}/activity-templates`}
        aiWallets={aiWallets}
        aiClassAccessEnabled={classAccessEnabled}
        aiDefaultClassWalletSettings={defaultClassWalletSettings}
        aiPlatformWalletBalance={platformWallet?.balance ?? 0}
        aiPlatformWalletSpendMode={spendModeForWallet(platformWallet)}
        aiUsageBreakdown={usageBreakdown}
        aiFundingHistory={fundingHistory}
        appLogs={appLogs}
        logFilters={{ level, source }}
        institutionBaseHref={`/platform/institutions/${id}`}
      />
    </PageLayout>
  );
}

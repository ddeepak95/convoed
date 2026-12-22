import { institutionView } from "@/lib/institutionNavigation";
import { notFound } from "next/navigation";

import PageLayout from "@/components/PageLayout";
import InstitutionDetailView from "@/components/Platform/InstitutionDetailView";
import { requireInstitutionAdminOrSuper } from "@/lib/dal";
import {
  getInstitution,
  getInstitutionMemberEmails,
  getUserEmailsByIds,
  listClassesInInstitution,
  listClassMoves,
  listInstitutionMembers,
  listInstitutions,
} from "@/lib/queries/institutions";
import { getInstitutionAiPolicy } from "@/lib/queries/aiInstitutionSettings";
import { getEffectiveSettingsForInstitution } from "@/lib/queries/settings";
import {
  getClassAiAccessEnabledMap,
} from "@/lib/queries/aiClassSettings";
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

function normalizeLevel(v?: string): "info" | "warn" | "error" | undefined {
  return v === "info" || v === "warn" || v === "error" ? v : undefined;
}

export const metadata = {
  title: "Institution admin",
};

/**
 * Institution-admin landing page. Renders the same `InstitutionDetailView`
 * as `/platform/institutions/[id]` but with `viewerRole="institution_admin"`
 * (or `"super_admin"` when a platform super admin lands here, since they
 * always pass the institution-admin gate).
 */
export default async function AdminInstitutionPage({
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
  const { supabase, viewerRole } = await requireInstitutionAdminOrSuper(id);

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
  // Super admins use the unrestricted `get_users_by_ids` RPC (covers members
  // and move audit rows). Institution admins fall back to the per-institution
  // member-email RPC, which is gated to the same institution and only
  // resolves emails for its own members — sufficient for the admins table.
  const userEmails = !allUserIds.length ? new Map<string, string>() :
    viewerRole === "super_admin"
      ? await getUserEmailsByIds(supabase, allUserIds)
      : await getInstitutionMemberEmails(supabase, id);

  const userEmailEntries: Array<[string, string]> = Array.from(
    userEmails.entries(),
  );
  const institutionNameEntries: Array<[string, string]> = allInstitutions.map(
    (inst) => [inst.id, inst.name],
  );

  // Only render the back link when the viewer has somewhere meaningful to go.
  // Single-institution admins are auto-redirected from `/admin` to here, so
  // pointing back there would just bounce them right back; omit the link in
  // that case. Multi-institution admins and super admins get a back link to
  // the `/admin` grid (super admins can also reach `/platform` via direct nav).
  const showBackLink = allInstitutions.length > 1;

  return (
    <PageLayout>
      <InstitutionDetailView
        institution={institution}
        members={members}
        classes={classes}
        moves={moves}
        userEmailEntries={userEmailEntries}
        institutionNameEntries={institutionNameEntries}
        viewerRole={viewerRole}
        backHref={showBackLink ? "/admin" : undefined}
        backLabel={showBackLink ? "Back to institutions" : undefined}
        effectiveSettings={effectiveSettings}
        institutionPolicy={institutionPolicy}
        classOverrideHrefBase={`/admin/institutions/${id}/classes`}
        notice={{ ok, error }}
        activityTemplatesManageHref={`/admin/institutions/${id}/activity-templates`}
        aiWallets={aiWallets}
        aiClassAccessEnabled={classAccessEnabled}
        aiDefaultClassWalletSettings={defaultClassWalletSettings}
        aiPlatformWalletBalance={platformWallet?.balance ?? 0}
        aiPlatformWalletSpendMode={spendModeForWallet(platformWallet)}
        aiUsageBreakdown={usageBreakdown}
        aiFundingHistory={fundingHistory}
        appLogs={appLogs}
        logFilters={{ level, source }}
        institutionBaseHref={`/admin/institutions/${id}`}
      />
    </PageLayout>
  );
}

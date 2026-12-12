import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { CompiledDataset } from "@/lib/rarity-engine";
import { getSupabaseServiceClient, isSupabaseConfigured } from "@/lib/supabase/server";
import {
  appendSubmissionToGoogleSheet,
  deleteSubmissionFromGoogleSheet,
  isGoogleSheetsConfigured,
  type SheetSubmissionRow,
} from "@/lib/google-sheets";
import type { PublicCardPayload, RarityBadge } from "@/types/bornrare";

export interface StoredSubmission {
  id: string;
  displayName: string;
  dateOfBirth: string;
  countryCode: string;
  countryName: string;
  ageAtSubmission: number;
  birthMonth: number;
  birthDay: number;
  birthYear: number;
  birthWeekday: string;
  generation: string;
  rarityScore: number | null;
  rarityPercentile: number | null;
  birthdayFrequency: number | null;
  rarityBadge: RarityBadge | null;
  datasetId: string | null;
  datasetScope: string | null;
  selectedTheme: string;
  referralSource: string | null;
  storageConsent: boolean;
  consentVersion: string;
  consentTimestamp: string;
  shareActionCount: number;
  deletionTokenHash: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredShareCard {
  id: string;
  shareToken: string;
  submissionId: string | null;
  approvedPublicPayload: PublicCardPayload;
  theme: string;
  imageUrl: string | null;
  deletionTokenHash: string;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
}

export interface StoredSheetSyncJob {
  id: string;
  submissionId: string;
  operation: "append" | "update_share" | "delete";
  status: "pending" | "synced" | "failed";
  attemptCount: number;
  lastError: string | null;
  nextRetryAt: string | null;
  syncedAt: string | null;
  createdAt: string;
}

export interface StoredLeaderboardEntry {
  id: string;
  submissionId: string | null;
  publicDisplayName: string;
  publicCountry: string | null;
  countryCode: string | null;
  birthMonth: number;
  birthDay: number;
  rarityScore: number;
  rarityBadge: RarityBadge;
  moderationStatus: "approved" | "flagged" | "hidden";
  reportCount: number;
  createdAt: string;
}

export interface StoredFeedback {
  id: string;
  category:
    | "incorrect_statistics"
    | "feature_request"
    | "bug_report"
    | "general"
    | "leaderboard_report";
  message: string;
  optionalEmail: string | null;
  status: "open" | "reviewed" | "resolved";
  createdAt: string;
}

export interface StoredAnalyticsEvent {
  id: string;
  anonymousSessionId: string;
  eventType: string;
  countryCode: string | null;
  platform: string | null;
  eventMetadata: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface StoredAuditLog {
  id: string;
  adminEmail: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
}

export interface PlatformSettings {
  dataRetentionDays: number;
  shareCardExpiryDays: number;
  leaderboardAutoApprove: boolean;
}

interface LocalStoreSchema {
  submissions: StoredSubmission[];
  shareCards: StoredShareCard[];
  sheetSyncJobs: StoredSheetSyncJob[];
  leaderboardEntries: StoredLeaderboardEntry[];
  feedback: StoredFeedback[];
  analyticsEvents: StoredAnalyticsEvent[];
  customDatasets: CompiledDataset[];
  auditLogs: StoredAuditLog[];
  settings: PlatformSettings;
}

const DEFAULT_SETTINGS: PlatformSettings = {
  dataRetentionDays: Number(process.env.DATA_RETENTION_DAYS || 365),
  shareCardExpiryDays: Number(process.env.SHARE_CARD_EXPIRY_DAYS || 30),
  leaderboardAutoApprove: true,
};

function getLocalStorePath(): string {
  return path.join(process.cwd(), ".local-data", "bornrare-store.json");
}

function readLocalStore(): LocalStoreSchema {
  const filePath = getLocalStorePath();
  if (!fs.existsSync(filePath)) {
    return {
      submissions: [],
      shareCards: [],
      sheetSyncJobs: [],
      leaderboardEntries: [],
      feedback: [],
      analyticsEvents: [],
      customDatasets: [],
      auditLogs: [],
      settings: { ...DEFAULT_SETTINGS },
    };
  }
  try {
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreSchema>;
    return {
      submissions: parsed.submissions ?? [],
      shareCards: parsed.shareCards ?? [],
      sheetSyncJobs: parsed.sheetSyncJobs ?? [],
      leaderboardEntries: parsed.leaderboardEntries ?? [],
      feedback: parsed.feedback ?? [],
      analyticsEvents: parsed.analyticsEvents ?? [],
      customDatasets: parsed.customDatasets ?? [],
      auditLogs: parsed.auditLogs ?? [],
      settings: parsed.settings ?? { ...DEFAULT_SETTINGS },
    };
  } catch {
    return {
      submissions: [],
      shareCards: [],
      sheetSyncJobs: [],
      leaderboardEntries: [],
      feedback: [],
      analyticsEvents: [],
      customDatasets: [],
      auditLogs: [],
      settings: { ...DEFAULT_SETTINGS },
    };
  }
}

function writeLocalStore(data: LocalStoreSchema): void {
  const filePath = getLocalStorePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export function toSheetRow(sub: StoredSubmission): SheetSubmissionRow {
  return {
    submissionId: sub.id,
    submissionTimestamp: sub.createdAt,
    name: sub.displayName,
    dateOfBirth: sub.dateOfBirth,
    country: sub.countryName,
    countryCode: sub.countryCode,
    ageAtSubmission: sub.ageAtSubmission,
    birthMonth: sub.birthMonth,
    birthDay: sub.birthDay,
    birthYear: sub.birthYear,
    birthdayWeekday: sub.birthWeekday,
    rarityScore: sub.rarityScore,
    rarityPercentile: sub.rarityPercentile,
    birthdayFrequency: sub.birthdayFrequency,
    rarityBadge: sub.rarityBadge,
    datasetId: sub.datasetId,
    datasetScope: sub.datasetScope,
    generation: sub.generation,
    selectedTheme: sub.selectedTheme,
    referralSource: sub.referralSource,
    storageConsent: sub.storageConsent,
    consentTimestamp: sub.consentTimestamp,
    shareActionCount: sub.shareActionCount,
  };
}

export async function saveConsentingSubmission(
  submission: StoredSubmission
): Promise<{ sheetsSyncStatus: "synced" | "failed" | "unconfigured" }> {
  if (!submission.storageConsent) {
    throw new Error("Refusing to store identifiable submission without explicit consent.");
  }

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { error } = await supabase.from("submissions").insert({
      id: submission.id,
      display_name: submission.displayName,
      date_of_birth: submission.dateOfBirth,
      country_code: submission.countryCode,
      country_name: submission.countryName,
      age_at_submission: submission.ageAtSubmission,
      birth_weekday: submission.birthWeekday,
      generation: submission.generation,
      rarity_score: submission.rarityScore,
      rarity_percentile: submission.rarityPercentile,
      birthday_frequency: submission.birthdayFrequency,
      rarity_badge: submission.rarityBadge,
      dataset_id: submission.datasetId,
      dataset_scope: submission.datasetScope,
      selected_theme: submission.selectedTheme,
      referral_source: submission.referralSource,
      storage_consent: true,
      consent_version: submission.consentVersion,
      consent_timestamp: submission.consentTimestamp,
      share_action_count: submission.shareActionCount,
      deletion_token_hash: submission.deletionTokenHash,
    });
    if (error) {
      throw new Error(`Failed to store submission in database: ${error.message}`);
    }
  } else {
    const store = readLocalStore();
    store.submissions.unshift(submission);
    writeLocalStore(store);
  }

  // Create Google Sheets sync job and attempt immediate sync
  const job: StoredSheetSyncJob = {
    id: crypto.randomUUID(),
    submissionId: submission.id,
    operation: "append",
    status: "pending",
    attemptCount: 0,
    lastError: null,
    nextRetryAt: null,
    syncedAt: null,
    createdAt: new Date().toISOString(),
  };

  if (!isGoogleSheetsConfigured()) {
    job.status = "pending";
    job.lastError = "Google Sheets credentials not configured yet.";
    await saveSheetSyncJob(job);
    return { sheetsSyncStatus: "unconfigured" };
  }

  try {
    job.attemptCount = 1;
    await appendSubmissionToGoogleSheet(toSheetRow(submission));
    job.status = "synced";
    job.syncedAt = new Date().toISOString();
    job.lastError = null;
    await saveSheetSyncJob(job);
    return { sheetsSyncStatus: "synced" };
  } catch (err) {
    job.status = "failed";
    job.lastError = err instanceof Error ? err.message : "Google Sheets sync failed";
    job.nextRetryAt = new Date(Date.now() + 5 * 60_000).toISOString();
    await saveSheetSyncJob(job);
    return { sheetsSyncStatus: "failed" };
  }
}

async function saveSheetSyncJob(job: StoredSheetSyncJob): Promise<void> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("sheet_sync_jobs").upsert({
      id: job.id,
      submission_id: job.submissionId,
      operation: job.operation,
      status: job.status,
      attempt_count: job.attemptCount,
      last_error: job.lastError,
      next_retry_at: job.nextRetryAt,
      synced_at: job.syncedAt,
      created_at: job.createdAt,
    });
    return;
  }
  const store = readLocalStore();
  const idx = store.sheetSyncJobs.findIndex((j) => j.id === job.id);
  if (idx >= 0) {
    store.sheetSyncJobs[idx] = job;
  } else {
    store.sheetSyncJobs.unshift(job);
  }
  writeLocalStore(store);
}

export async function listSubmissions(filters?: {
  search?: string;
  countryCode?: string;
  birthMonth?: number;
  rarityBadge?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ items: StoredSubmission[]; total: number }> {
  const page = Math.max(1, filters?.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters?.pageSize ?? 25));

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    let query = supabase
      .from("submissions")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false });

    if (filters?.search) {
      query = query.ilike("display_name", `%${filters.search}%`);
    }
    if (filters?.countryCode) {
      query = query.eq("country_code", filters.countryCode.toUpperCase());
    }
    if (filters?.rarityBadge) {
      query = query.eq("rarity_badge", filters.rarityBadge);
    }

    const from = (page - 1) * pageSize;
    const { data, count } = await query.range(from, from + pageSize - 1);
    const items: StoredSubmission[] = (data ?? []).map((r) => {
      const [y, m, d] = String(r.date_of_birth).split("-").map(Number);
      return {
        id: r.id,
        displayName: r.display_name,
        dateOfBirth: r.date_of_birth,
        countryCode: r.country_code,
        countryName: r.country_name,
        ageAtSubmission: r.age_at_submission,
        birthYear: y,
        birthMonth: m,
        birthDay: d,
        birthWeekday: r.birth_weekday,
        generation: r.generation,
        rarityScore: r.rarity_score,
        rarityPercentile: r.rarity_percentile ? Number(r.rarity_percentile) : null,
        birthdayFrequency: r.birthday_frequency ? Number(r.birthday_frequency) : null,
        rarityBadge: r.rarity_badge,
        datasetId: r.dataset_id,
        datasetScope: r.dataset_scope,
        selectedTheme: r.selected_theme,
        referralSource: r.referral_source,
        storageConsent: r.storage_consent,
        consentVersion: r.consent_version,
        consentTimestamp: r.consent_timestamp,
        shareActionCount: r.share_action_count,
        deletionTokenHash: r.deletion_token_hash,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    });
    const filtered = filters?.birthMonth
      ? items.filter((i) => i.birthMonth === filters.birthMonth)
      : items;
    return { items: filtered, total: count ?? filtered.length };
  }

  const store = readLocalStore();
  let list = [...store.submissions];
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    list = list.filter((s) => s.displayName.toLowerCase().includes(q));
  }
  if (filters?.countryCode) {
    list = list.filter((s) => s.countryCode === filters.countryCode!.toUpperCase());
  }
  if (filters?.birthMonth) {
    list = list.filter((s) => s.birthMonth === filters.birthMonth);
  }
  if (filters?.rarityBadge) {
    list = list.filter((s) => s.rarityBadge === filters.rarityBadge);
  }

  const total = list.length;
  const start = (page - 1) * pageSize;
  return { items: list.slice(start, start + pageSize), total };
}

export async function deleteSubmissionById(
  submissionId: string
): Promise<{ deleted: boolean; sheetRowDeleted: boolean }> {
  let sheetRowDeleted = false;
  try {
    const res = await deleteSubmissionFromGoogleSheet(submissionId);
    sheetRowDeleted = res.deleted;
  } catch {
    sheetRowDeleted = false;
  }

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("submissions")
      .delete()
      .eq("id", submissionId)
      .select("id");
    return { deleted: Boolean(data && data.length > 0), sheetRowDeleted };
  }

  const store = readLocalStore();
  const prevLen = store.submissions.length;
  store.submissions = store.submissions.filter((s) => s.id !== submissionId);
  store.shareCards = store.shareCards.filter((c) => c.submissionId !== submissionId);
  store.leaderboardEntries = store.leaderboardEntries.filter(
    (l) => l.submissionId !== submissionId
  );
  store.sheetSyncJobs = store.sheetSyncJobs.filter((j) => j.submissionId !== submissionId);
  writeLocalStore(store);
  return { deleted: store.submissions.length < prevLen, sheetRowDeleted };
}

export async function deleteDataByTokenHash(tokenHash: string): Promise<{
  deletedSubmissions: number;
  revokedShareCards: number;
  sheetRowsDeleted: number;
}> {
  let deletedSubmissions = 0;
  let revokedShareCards = 0;
  let sheetRowsDeleted = 0;

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data: subs } = await supabase
      .from("submissions")
      .select("id")
      .eq("deletion_token_hash", tokenHash);
    for (const sub of subs ?? []) {
      const res = await deleteSubmissionById(sub.id);
      if (res.deleted) deletedSubmissions += 1;
      if (res.sheetRowDeleted) sheetRowsDeleted += 1;
    }
    const { data: cards } = await supabase
      .from("public_share_cards")
      .delete()
      .eq("deletion_token_hash", tokenHash)
      .select("id");
    revokedShareCards = cards?.length ?? 0;
    return { deletedSubmissions, revokedShareCards, sheetRowsDeleted };
  }

  const store = readLocalStore();
  const matchingSubs = store.submissions.filter((s) => s.deletionTokenHash === tokenHash);
  for (const sub of matchingSubs) {
    try {
      const sheetRes = await deleteSubmissionFromGoogleSheet(sub.id);
      if (sheetRes.deleted) sheetRowsDeleted += 1;
    } catch {
      // ignore remote error during local clean
    }
    deletedSubmissions += 1;
  }

  const subIds = new Set(matchingSubs.map((s) => s.id));
  const prevCards = store.shareCards.length;
  store.submissions = store.submissions.filter((s) => s.deletionTokenHash !== tokenHash);
  store.shareCards = store.shareCards.filter(
    (c) => c.deletionTokenHash !== tokenHash && (!c.submissionId || !subIds.has(c.submissionId))
  );
  revokedShareCards = prevCards - store.shareCards.length;
  store.leaderboardEntries = store.leaderboardEntries.filter(
    (l) => !l.submissionId || !subIds.has(l.submissionId)
  );
  store.sheetSyncJobs = store.sheetSyncJobs.filter((j) => !subIds.has(j.submissionId));
  writeLocalStore(store);

  return { deletedSubmissions, revokedShareCards, sheetRowsDeleted };
}

export async function createShareCard(card: StoredShareCard): Promise<StoredShareCard> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("public_share_cards").insert({
      id: card.id,
      share_token: card.shareToken,
      submission_id: card.submissionId,
      approved_public_payload: card.approvedPublicPayload,
      theme: card.theme,
      image_url: card.imageUrl,
      deletion_token_hash: card.deletionTokenHash,
      expires_at: card.expiresAt,
      revoked_at: card.revokedAt,
    });
    return card;
  }
  const store = readLocalStore();
  store.shareCards.unshift(card);
  writeLocalStore(store);
  return card;
}

export async function getShareCardByToken(token: string): Promise<StoredShareCard | null> {
  const nowIso = new Date().toISOString();
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("public_share_cards")
      .select("*")
      .eq("share_token", token)
      .is("revoked_at", null)
      .gt("expires_at", nowIso)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      shareToken: data.share_token,
      submissionId: data.submission_id,
      approvedPublicPayload: data.approved_public_payload as PublicCardPayload,
      theme: data.theme,
      imageUrl: data.image_url,
      deletionTokenHash: data.deletion_token_hash,
      expiresAt: data.expires_at,
      revokedAt: data.revoked_at,
      createdAt: data.created_at,
    };
  }
  const store = readLocalStore();
  const found = store.shareCards.find(
    (c) => c.shareToken === token && !c.revokedAt && c.expiresAt > nowIso
  );
  return found ?? null;
}

export async function revokeShareCard(
  token: string,
  deletionTokenHash?: string,
  isAdmin: boolean = false
): Promise<boolean> {
  const nowIso = new Date().toISOString();
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    let query = supabase
      .from("public_share_cards")
      .update({ revoked_at: nowIso })
      .eq("share_token", token);
    if (!isAdmin && deletionTokenHash) {
      query = query.eq("deletion_token_hash", deletionTokenHash);
    }
    const { data } = await query.select("id");
    return Boolean(data && data.length > 0);
  }
  const store = readLocalStore();
  const target = store.shareCards.find((c) => c.shareToken === token);
  if (!target) return false;
  if (!isAdmin && target.deletionTokenHash !== deletionTokenHash) {
    return false;
  }
  target.revokedAt = nowIso;
  writeLocalStore(store);
  return true;
}

export async function recordAnalyticsEvent(event: Omit<StoredAnalyticsEvent, "id" | "createdAt">): Promise<void> {
  const full: StoredAnalyticsEvent = {
    ...event,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("analytics_events").insert({
      id: full.id,
      anonymous_session_id: full.anonymousSessionId,
      event_type: full.eventType,
      country_code: full.countryCode,
      platform: full.platform,
      event_metadata: full.eventMetadata,
    });
    return;
  }
  const store = readLocalStore();
  store.analyticsEvents.unshift(full);
  if (store.analyticsEvents.length > 5000) {
    store.analyticsEvents = store.analyticsEvents.slice(0, 5000);
  }
  writeLocalStore(store);
}

export async function getPublicCommunityStats() {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const [{ count: totalCards }, { count: totalShares }, { data: subs }] = await Promise.all([
      supabase.from("public_share_cards").select("*", { count: "exact", head: true }),
      supabase
        .from("analytics_events")
        .select("*", { count: "exact", head: true })
        .eq("event_type", "share_clicked"),
      supabase.from("submissions").select("country_code, date_of_birth"),
    ]);

    const countries = new Set((subs ?? []).map((s) => s.country_code));
    const dateFreq = new Map<string, number>();
    for (const s of subs ?? []) {
      const [, m, d] = String(s.date_of_birth).split("-");
      const key = `${Number(m)}/${Number(d)}`;
      dateFreq.set(key, (dateFreq.get(key) ?? 0) + 1);
    }
    const topBirthdays = Array.from(dateFreq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([date, count]) => ({ date, count }));

    return {
      sufficientData: (subs?.length ?? 0) >= 5 || (totalCards ?? 0) >= 5,
      totalSubmissions: subs?.length ?? 0,
      totalCardsGenerated: totalCards ?? 0,
      countriesRepresented: countries.size,
      totalShareActions: totalShares ?? 0,
      mostExploredBirthdays: topBirthdays,
    };
  }

  const store = readLocalStore();
  const countries = new Set(store.submissions.map((s) => s.countryCode));
  const dateFreq = new Map<string, number>();
  for (const s of store.submissions) {
    const key = `${s.birthMonth}/${s.birthDay}`;
    dateFreq.set(key, (dateFreq.get(key) ?? 0) + 1);
  }
  const topBirthdays = Array.from(dateFreq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([date, count]) => ({ date, count }));

  const shareActions = store.analyticsEvents.filter((e) => e.eventType === "share_clicked").length;
  return {
    sufficientData: store.submissions.length >= 5 || store.shareCards.length >= 5,
    totalSubmissions: store.submissions.length,
    totalCardsGenerated: store.shareCards.length,
    countriesRepresented: countries.size,
    totalShareActions: shareActions,
    mostExploredBirthdays: topBirthdays,
  };
}

export async function createLeaderboardEntry(
  entry: Omit<StoredLeaderboardEntry, "id" | "createdAt" | "reportCount">
): Promise<StoredLeaderboardEntry> {
  const full: StoredLeaderboardEntry = {
    ...entry,
    id: crypto.randomUUID(),
    reportCount: 0,
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("leaderboard_entries").insert({
      id: full.id,
      submission_id: full.submissionId,
      public_display_name: full.publicDisplayName,
      public_country: full.publicCountry,
      country_code: full.countryCode,
      birth_month: full.birthMonth,
      birth_day: full.birthDay,
      rarity_score: full.rarityScore,
      rarity_badge: full.rarityBadge,
      moderation_status: full.moderationStatus,
    });
    return full;
  }

  const store = readLocalStore();
  store.leaderboardEntries.unshift(full);
  writeLocalStore(store);
  return full;
}

export async function listLeaderboardEntries(options?: {
  countryCode?: string;
  search?: string;
  includeModerated?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{ items: StoredLeaderboardEntry[]; total: number }> {
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, options?.pageSize ?? 20));

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    let query = supabase
      .from("leaderboard_entries")
      .select("*", { count: "exact" })
      .order("rarity_score", { ascending: false });

    if (!options?.includeModerated) {
      query = query.eq("moderation_status", "approved");
    }
    if (options?.countryCode) {
      query = query.eq("country_code", options.countryCode.toUpperCase());
    }
    if (options?.search) {
      query = query.ilike("public_display_name", `%${options.search}%`);
    }

    const from = (page - 1) * pageSize;
    const { data, count } = await query.range(from, from + pageSize - 1);
    return {
      items: (data ?? []).map((r) => ({
        id: r.id,
        submissionId: r.submission_id,
        publicDisplayName: r.public_display_name,
        publicCountry: r.public_country,
        countryCode: r.country_code,
        birthMonth: r.birth_month,
        birthDay: r.birth_day,
        rarityScore: r.rarity_score,
        rarityBadge: r.rarity_badge,
        moderationStatus: r.moderation_status,
        reportCount: r.report_count,
        createdAt: r.created_at,
      })),
      total: count ?? 0,
    };
  }

  const store = readLocalStore();
  let items = [...store.leaderboardEntries];
  if (!options?.includeModerated) {
    items = items.filter((e) => e.moderationStatus === "approved");
  }
  if (options?.countryCode) {
    items = items.filter((e) => e.countryCode === options.countryCode!.toUpperCase());
  }
  if (options?.search) {
    const q = options.search.toLowerCase();
    items = items.filter((e) => e.publicDisplayName.toLowerCase().includes(q));
  }
  items.sort((a, b) => b.rarityScore - a.rarityScore);
  const total = items.length;
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total };
}

export async function moderateLeaderboardEntry(
  id: string,
  status: "approved" | "flagged" | "hidden"
): Promise<boolean> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("leaderboard_entries")
      .update({ moderation_status: status })
      .eq("id", id)
      .select("id");
    return Boolean(data && data.length > 0);
  }
  const store = readLocalStore();
  const found = store.leaderboardEntries.find((e) => e.id === id);
  if (!found) return false;
  found.moderationStatus = status;
  writeLocalStore(store);
  return true;
}

export async function reportLeaderboardEntry(id: string): Promise<boolean> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("leaderboard_entries")
      .select("report_count")
      .eq("id", id)
      .maybeSingle();
    if (!data) return false;
    const nextCount = (data.report_count ?? 0) + 1;
    await supabase
      .from("leaderboard_entries")
      .update({
        report_count: nextCount,
        ...(nextCount >= 3 ? { moderation_status: "flagged" } : {}),
      })
      .eq("id", id);
    return true;
  }
  const store = readLocalStore();
  const found = store.leaderboardEntries.find((e) => e.id === id);
  if (!found) return false;
  found.reportCount += 1;
  if (found.reportCount >= 3) found.moderationStatus = "flagged";
  writeLocalStore(store);
  return true;
}

export async function createFeedback(
  fb: Omit<StoredFeedback, "id" | "status" | "createdAt">
): Promise<StoredFeedback> {
  const full: StoredFeedback = {
    ...fb,
    id: crypto.randomUUID(),
    status: "open",
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("feedback").insert({
      id: full.id,
      category: full.category,
      message: full.message,
      optional_email: full.optionalEmail,
      status: full.status,
    });
    return full;
  }
  const store = readLocalStore();
  store.feedback.unshift(full);
  writeLocalStore(store);
  return full;
}

export async function listFeedback(): Promise<StoredFeedback[]> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false });
    return (data ?? []).map((r) => ({
      id: r.id,
      category: r.category,
      message: r.message,
      optionalEmail: r.optional_email,
      status: r.status,
      createdAt: r.created_at,
    }));
  }
  return readLocalStore().feedback;
}

export async function listSheetSyncJobs(): Promise<StoredSheetSyncJob[]> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("sheet_sync_jobs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    return (data ?? []).map((r) => ({
      id: r.id,
      submissionId: r.submission_id,
      operation: r.operation,
      status: r.status,
      attemptCount: r.attempt_count,
      lastError: r.last_error,
      nextRetryAt: r.next_retry_at,
      syncedAt: r.synced_at,
      createdAt: r.created_at,
    }));
  }
  return readLocalStore().sheetSyncJobs;
}

export async function retryPendingSheetJobs(): Promise<{
  attempted: number;
  synced: number;
  failed: number;
}> {
  if (!isGoogleSheetsConfigured()) {
    return { attempted: 0, synced: 0, failed: 0 };
  }
  const jobs = await listSheetSyncJobs();
  const targets = jobs.filter((j) => j.status === "pending" || j.status === "failed");
  const { items: submissions } = await listSubmissions({ page: 1, pageSize: 500 });
  const subMap = new Map(submissions.map((s) => [s.id, s]));

  let synced = 0;
  let failed = 0;

  for (const job of targets) {
    const sub = subMap.get(job.submissionId);
    if (!sub) continue;
    try {
      await appendSubmissionToGoogleSheet(toSheetRow(sub));
      job.status = "synced";
      job.attemptCount += 1;
      job.syncedAt = new Date().toISOString();
      job.lastError = null;
      await saveSheetSyncJob(job);
      synced += 1;
    } catch (err) {
      job.status = "failed";
      job.attemptCount += 1;
      job.lastError = err instanceof Error ? err.message : "Retry failed";
      job.nextRetryAt = new Date(Date.now() + 15 * 60_000).toISOString();
      await saveSheetSyncJob(job);
      failed += 1;
    }
  }

  return { attempted: targets.length, synced, failed };
}

export async function listCustomDatasets(): Promise<CompiledDataset[]> {
  // Custom datasets are stored in local JSON store or Supabase datasets + birthday_statistics
  const store = readLocalStore();
  return store.customDatasets;
}

export async function saveCustomDataset(dataset: CompiledDataset): Promise<void> {
  const store = readLocalStore();
  const idx = store.customDatasets.findIndex((d) => d.metadata.slug === dataset.metadata.slug);
  if (idx >= 0) {
    store.customDatasets[idx] = dataset;
  } else {
    store.customDatasets.unshift(dataset);
  }
  writeLocalStore(store);

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("datasets").upsert(
      {
        id: dataset.metadata.id,
        slug: dataset.metadata.slug,
        dataset_name: dataset.metadata.datasetName,
        source_organization: dataset.metadata.sourceOrganization,
        source_url: dataset.metadata.sourceUrl,
        country_code: dataset.metadata.countryCode,
        geographic_scope: dataset.metadata.geographicScope,
        coverage_start: dataset.metadata.coverageStart,
        coverage_end: dataset.metadata.coverageEnd,
        total_births: dataset.metadata.totalBirths,
        granularity: dataset.metadata.granularity,
        dataset_version: dataset.metadata.datasetVersion,
        methodology: dataset.metadata.methodology,
        license: dataset.metadata.license,
        limitations: dataset.metadata.limitations,
        is_active: true,
        is_default_reference: dataset.metadata.isDefaultReference,
      },
      { onConflict: "slug" }
    );
  }
}

export async function logAdminAudit(entry: Omit<StoredAuditLog, "id" | "createdAt">): Promise<void> {
  const full: StoredAuditLog = {
    ...entry,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("admin_audit_logs").insert({
      id: full.id,
      action: full.action,
      resource_type: full.resourceType,
      resource_id: full.resourceId,
      metadata: { adminEmail: full.adminEmail },
    });
    return;
  }
  const store = readLocalStore();
  store.auditLogs.unshift(full);
  writeLocalStore(store);
}

export async function listAdminAuditLogs(): Promise<StoredAuditLog[]> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("admin_audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []).map((r) => ({
      id: r.id,
      adminEmail: (r.metadata as { adminEmail?: string })?.adminEmail ?? "admin",
      action: r.action,
      resourceType: r.resource_type,
      resourceId: r.resource_id,
      createdAt: r.created_at,
    }));
  }
  return readLocalStore().auditLogs;
}

export async function getPlatformSettings(): Promise<PlatformSettings> {
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    const { data } = await supabase
      .from("platform_settings")
      .select("value")
      .eq("key", "general")
      .maybeSingle();
    if (data?.value) {
      return { ...DEFAULT_SETTINGS, ...(data.value as Partial<PlatformSettings>) };
    }
    return DEFAULT_SETTINGS;
  }
  return readLocalStore().settings;
}

export async function updatePlatformSettings(next: Partial<PlatformSettings>): Promise<PlatformSettings> {
  const current = await getPlatformSettings();
  const merged = { ...current, ...next };
  const supabase = getSupabaseServiceClient();
  if (supabase && isSupabaseConfigured()) {
    await supabase.from("platform_settings").upsert({
      key: "general",
      value: merged,
      updated_at: new Date().toISOString(),
    });
    return merged;
  }
  const store = readLocalStore();
  store.settings = merged;
  writeLocalStore(store);
  return merged;
}

export async function getAdminOverviewAnalytics() {
  const [{ items: submissions, total: totalSubmissions }, jobs, feedback, storeEvents] =
    await Promise.all([
      listSubmissions({ page: 1, pageSize: 1000 }),
      listSheetSyncJobs(),
      listFeedback(),
      (async () => {
        const supabase = getSupabaseServiceClient();
        if (supabase && isSupabaseConfigured()) {
          const { data } = await supabase
            .from("analytics_events")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(2000);
          return (data ?? []).map((r) => ({
            id: r.id,
            anonymousSessionId: r.anonymous_session_id,
            eventType: r.event_type,
            countryCode: r.country_code,
            platform: r.platform,
            eventMetadata: r.event_metadata ?? {},
            createdAt: r.created_at,
          }));
        }
        return readLocalStore().analyticsEvents;
      })(),
    ]);

  const countries = new Set(submissions.map((s) => s.countryCode));
  const scores = submissions
    .map((s) => s.rarityScore)
    .filter((v): v is number => typeof v === "number");
  const avgRarityScore =
    scores.length > 0
      ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1))
      : null;

  const themeCounts = new Map<string, number>();
  const countryCounts = new Map<string, number>();
  const badgeCounts = new Map<string, number>();
  const monthCounts = new Array<number>(12).fill(0);
  const dailyTrend = new Map<string, number>();

  for (const s of submissions) {
    themeCounts.set(s.selectedTheme, (themeCounts.get(s.selectedTheme) ?? 0) + 1);
    countryCounts.set(s.countryName, (countryCounts.get(s.countryName) ?? 0) + 1);
    if (s.rarityBadge) {
      badgeCounts.set(s.rarityBadge, (badgeCounts.get(s.rarityBadge) ?? 0) + 1);
    }
    if (s.birthMonth >= 1 && s.birthMonth <= 12) {
      monthCounts[s.birthMonth - 1] += 1;
    }
    const dayKey = s.createdAt.slice(0, 10);
    dailyTrend.set(dayKey, (dailyTrend.get(dayKey) ?? 0) + 1);
  }

  const mostPopularTheme =
    Array.from(themeCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "cosmic-purple";

  const shareClicks = storeEvents.filter((e) => e.eventType === "share_clicked");
  const platformShares = new Map<string, number>();
  for (const e of shareClicks) {
    const plat = e.platform || "unknown";
    platformShares.set(plat, (platformShares.get(plat) ?? 0) + 1);
  }

  const community = await getPublicCommunityStats();

  return {
    summary: {
      totalConsentingSubmissions: totalSubmissions,
      totalCardsGenerated: community.totalCardsGenerated,
      countriesRepresented: countries.size,
      totalShareActions: shareClicks.length,
      mostPopularTheme,
      averageRarityScore: avgRarityScore,
      openFeedbackCount: feedback.filter((f) => f.status === "open").length,
      sheetsConfigured: isGoogleSheetsConfigured(),
      pendingSyncJobs: jobs.filter((j) => j.status === "pending").length,
      failedSyncJobs: jobs.filter((j) => j.status === "failed").length,
      syncedJobs: jobs.filter((j) => j.status === "synced").length,
      lastSyncedAt: jobs.find((j) => j.status === "synced")?.syncedAt ?? null,
    },
    charts: {
      dailyTrend: Array.from(dailyTrend.entries())
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([date, count]) => ({ date, count })),
      countryDistribution: Array.from(countryCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([country, count]) => ({ country, count })),
      birthMonthDistribution: monthCounts.map((count, idx) => ({
        month: idx + 1,
        count,
      })),
      badgeDistribution: Array.from(badgeCounts.entries()).map(([badge, count]) => ({
        badge,
        count,
      })),
      themeDistribution: Array.from(themeCounts.entries()).map(([theme, count]) => ({
        theme,
        count,
      })),
      platformDistribution: Array.from(platformShares.entries()).map(([platform, count]) => ({
        platform,
        count,
      })),
    },
  };
}

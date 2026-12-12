import { google } from "googleapis";
import { neutralizeSpreadsheetFormula } from "@/lib/validation/schemas";

export interface SheetSubmissionRow {
  submissionId: string;
  submissionTimestamp: string;
  name: string;
  dateOfBirth: string;
  country: string;
  countryCode: string;
  ageAtSubmission: number;
  birthMonth: number;
  birthDay: number;
  birthYear: number;
  birthdayWeekday: string;
  rarityScore: number | null;
  rarityPercentile: number | null;
  birthdayFrequency: number | null;
  rarityBadge: string | null;
  datasetId: string | null;
  datasetScope: string | null;
  generation: string;
  selectedTheme: string;
  referralSource: string | null;
  storageConsent: boolean;
  consentTimestamp: string;
  shareActionCount: number;
}

export const REQUIRED_SHEET_HEADERS = [
  "Submission ID",
  "Submission Timestamp",
  "Name",
  "Date of Birth",
  "Country",
  "Country Code",
  "Age at Submission",
  "Birth Month",
  "Birth Day",
  "Birth Year",
  "Birthday Weekday",
  "Rarity Score",
  "Rarity Percentile",
  "Birthday Frequency",
  "Rarity Badge",
  "Dataset ID",
  "Dataset Scope",
  "Generation",
  "Selected Theme",
  "Referral Source",
  "Storage Consent",
  "Consent Timestamp",
  "Share Action Count",
] as const;

export function isGoogleSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY
  );
}

function getTabName(): string {
  return process.env.GOOGLE_SHEETS_TAB_NAME || "User Submissions";
}

function getSheetsClient() {
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_PRIVATE_KEY;
  if (!clientEmail || !rawKey) {
    throw new Error("Google Sheets service account credentials are not configured.");
  }
  const privateKey = rawKey.replace(/\\n/g, "\n");
  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

export async function ensureSheetHeaders(): Promise<void> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  if (!spreadsheetId) throw new Error("Missing GOOGLE_SHEETS_SPREADSHEET_ID");

  const sheets = getSheetsClient();
  const tab = getTabName();

  // Auto-create the target worksheet tab if the spreadsheet does not have it yet
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const hasTab = meta.data.sheets?.some((s) => s.properties?.title === tab);
  if (!hasTab) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: tab } } }],
      },
    });
  }

  const range = `'${tab}'!A1:W1`;
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  const existing = res.data.values?.[0];
  if (!existing || existing.length === 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range,
      valueInputOption: "RAW",
      requestBody: {
        values: [[...REQUIRED_SHEET_HEADERS]],
      },
    });
  }
}

function serializeSubmissionRow(row: SheetSubmissionRow): string[] {
  return [
    neutralizeSpreadsheetFormula(row.submissionId),
    neutralizeSpreadsheetFormula(row.submissionTimestamp),
    neutralizeSpreadsheetFormula(row.name),
    neutralizeSpreadsheetFormula(row.dateOfBirth),
    neutralizeSpreadsheetFormula(row.country),
    neutralizeSpreadsheetFormula(row.countryCode),
    String(row.ageAtSubmission),
    String(row.birthMonth),
    String(row.birthDay),
    String(row.birthYear),
    neutralizeSpreadsheetFormula(row.birthdayWeekday),
    row.rarityScore !== null ? String(row.rarityScore) : "",
    row.rarityPercentile !== null ? String(row.rarityPercentile) : "",
    row.birthdayFrequency !== null ? String(row.birthdayFrequency) : "",
    neutralizeSpreadsheetFormula(row.rarityBadge ?? ""),
    neutralizeSpreadsheetFormula(row.datasetId ?? ""),
    neutralizeSpreadsheetFormula(row.datasetScope ?? ""),
    neutralizeSpreadsheetFormula(row.generation),
    neutralizeSpreadsheetFormula(row.selectedTheme),
    neutralizeSpreadsheetFormula(row.referralSource ?? ""),
    row.storageConsent ? "TRUE" : "FALSE",
    neutralizeSpreadsheetFormula(row.consentTimestamp),
    String(row.shareActionCount),
  ];
}

export async function appendSubmissionToGoogleSheet(
  row: SheetSubmissionRow
): Promise<{ status: "synced" | "duplicate_skipped" }> {
  if (!isGoogleSheetsConfigured()) {
    throw new Error("Google Sheets credentials are not configured.");
  }
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID!;
  const sheets = getSheetsClient();
  const tab = getTabName();

  await ensureSheetHeaders();

  // Duplicate prevention: scan Column A for submissionId
  const colA = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${tab}'!A:A`,
  });
  const existingIds = new Set((colA.data.values ?? []).flat());
  if (existingIds.has(row.submissionId)) {
    return { status: "duplicate_skipped" };
  }

  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `'${tab}'!A:W`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: {
      values: [serializeSubmissionRow(row)],
    },
  });

  return { status: "synced" };
}

export async function deleteSubmissionFromGoogleSheet(
  submissionId: string
): Promise<{ deleted: boolean }> {
  if (!isGoogleSheetsConfigured()) {
    return { deleted: false };
  }
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID!;
  const sheets = getSheetsClient();
  const tab = getTabName();

  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const sheet = meta.data.sheets?.find((s) => s.properties?.title === tab);
  const sheetId = sheet?.properties?.sheetId;
  if (sheetId === undefined) return { deleted: false };

  const colA = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${tab}'!A:A`,
  });
  const rows = colA.data.values ?? [];
  const rowIndex = rows.findIndex((r) => r[0] === submissionId);
  if (rowIndex <= 0) {
    return { deleted: false };
  }

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId,
              dimension: "ROWS",
              startIndex: rowIndex,
              endIndex: rowIndex + 1,
            },
          },
        },
      ],
    },
  });

  return { deleted: true };
}

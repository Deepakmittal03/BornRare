import fs from "node:fs";
import path from "node:path";
import type { CompiledDataset } from "./index";
import type { DatasetMetadata } from "@/types/bornrare";

let cachedCatalog: DatasetMetadata[] | null = null;
const datasetCache = new Map<string, CompiledDataset>();

function getProcessedDir(): string {
  return path.join(process.cwd(), "datasets", "processed");
}

export function getBuiltinDatasetCatalog(): DatasetMetadata[] {
  if (cachedCatalog) return cachedCatalog;
  const catalogPath = path.join(getProcessedDir(), "catalog.json");
  if (!fs.existsSync(catalogPath)) {
    return [];
  }
  cachedCatalog = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as DatasetMetadata[];
  return cachedCatalog;
}

export function loadBuiltinDatasetBySlug(slug: string): CompiledDataset | null {
  const safeSlug = slug.replace(/[^a-z0-9-]/gi, "");
  if (!safeSlug) return null;

  const existing = datasetCache.get(safeSlug);
  if (existing) return existing;

  const filePath = path.join(getProcessedDir(), `${safeSlug}.json`);
  if (!fs.existsSync(filePath)) return null;

  const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as CompiledDataset;
  datasetCache.set(safeSlug, parsed);
  return parsed;
}

export function getDefaultReferenceDataset(
  customDatasets: CompiledDataset[] = []
): CompiledDataset | null {
  const activeCustomDefault = customDatasets.find((d) => d.metadata.isDefaultReference);
  if (activeCustomDefault) return activeCustomDefault;

  const catalog = getBuiltinDatasetCatalog();
  const def = catalog.find((d) => d.isDefaultReference) ?? catalog[0];
  if (!def) return null;
  return loadBuiltinDatasetBySlug(def.slug);
}

export function getAllAvailableDatasets(
  customDatasets: CompiledDataset[] = []
): DatasetMetadata[] {
  const builtins = getBuiltinDatasetCatalog();
  const bySlug = new Map<string, DatasetMetadata>();
  for (const item of builtins) {
    bySlug.set(item.slug, item);
  }
  for (const custom of customDatasets) {
    bySlug.set(custom.metadata.slug, custom.metadata);
  }
  return Array.from(bySlug.values());
}

export function loadDatasetBySlugOrId(
  slugOrId: string,
  customDatasets: CompiledDataset[] = []
): CompiledDataset | null {
  const custom = customDatasets.find(
    (d) => d.metadata.slug === slugOrId || d.metadata.id === slugOrId
  );
  if (custom) return custom;

  const catalog = getBuiltinDatasetCatalog();
  const matched = catalog.find((c) => c.slug === slugOrId || c.id === slugOrId);
  if (!matched) return null;
  return loadBuiltinDatasetBySlug(matched.slug);
}

export function findCountryDataset(
  countryCode: string,
  customDatasets: CompiledDataset[] = []
): CompiledDataset | null {
  const upper = countryCode.toUpperCase();
  const customMatch = customDatasets.find(
    (d) => d.metadata.countryCode?.toUpperCase() === upper
  );
  if (customMatch) return customMatch;

  const catalog = getBuiltinDatasetCatalog();
  // Prefer the default/largest dataset for that country
  const matches = catalog.filter((c) => c.countryCode?.toUpperCase() === upper);
  if (matches.length === 0) return null;
  const preferred = matches.find((m) => m.isDefaultReference) ?? matches[0];
  return loadBuiltinDatasetBySlug(preferred.slug);
}

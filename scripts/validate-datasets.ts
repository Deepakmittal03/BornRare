import fs from "node:fs";
import path from "node:path";
import type { CompiledDataset } from "@/lib/rarity-engine";

function main() {
  const outDir = path.join(process.cwd(), "datasets", "processed");
  const catalogPath = path.join(outDir, "catalog.json");
  if (!fs.existsSync(catalogPath)) {
    throw new Error("Missing datasets/processed/catalog.json. Run npm run datasets:build first.");
  }
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as Array<{ slug: string }>;
  for (const item of catalog) {
    const filePath = path.join(outDir, `${item.slug}.json`);
    const dataset = JSON.parse(fs.readFileSync(filePath, "utf8")) as CompiledDataset;
    if (dataset.calendarStats.length !== 366) {
      throw new Error(`${item.slug}: expected 366 calendar days, got ${dataset.calendarStats.length}`);
    }
    const sumNorm = dataset.calendarStats.reduce((s, d) => s + d.normalizedFrequency, 0);
    if (Math.abs(sumNorm - 100) > 0.05) {
      throw new Error(`${item.slug}: normalized frequencies sum to ${sumNorm}, expected ~100`);
    }
    const dec25 = dataset.calendarStats.find((d) => d.month === 12 && d.day === 25);
    const sep9 = dataset.calendarStats.find((d) => d.month === 9 && d.day === 9);
    console.log(
      `Verified ${item.slug}: totalBirths=${dataset.metadata.totalBirths.toLocaleString("en-US")}, Dec 25 rank=#${dec25?.rarityRank}, Sep 9 rank=#${sep9?.rarityRank}`
    );
  }
}

main();

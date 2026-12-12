import type { Metadata } from "next";
import { getAllAvailableDatasets } from "@/lib/rarity-engine/datasets";
import { listCustomDatasets } from "@/lib/storage/data-store";
import { GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Dataset Sources & Provenance",
  description:
    "Inspect every birth dataset powering BornRare, including source organizations, date coverage, sample sizes, licenses, and limitations.",
};

export default async function DataSourcesPage() {
  const custom = await listCustomDatasets();
  const datasets = getAllAvailableDatasets(custom);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#22D3EE]">
          Open Data Provenance
        </p>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Dataset Sources</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Every statistical claim on BornRare is anchored to the datasets listed below.
        </p>
      </div>

      <div className="space-y-5">
        {datasets.map((ds) => (
          <GlassCard key={ds.id} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold">{ds.datasetName}</h2>
              {ds.isDefaultReference && (
                <span className="rounded-full border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-3 py-0.5 text-xs font-semibold text-[#22D3EE]">
                  Default Reference
                </span>
              )}
            </div>
            <div className="grid gap-3 text-xs sm:grid-cols-4">
              <div>
                <span className="text-[var(--text-secondary)]">Coverage</span>
                <p className="font-mono font-semibold">
                  {ds.coverageStart} → {ds.coverageEnd}
                </p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Total Births</span>
                <p className="font-mono font-semibold">{ds.totalBirths.toLocaleString("en-US")}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Granularity</span>
                <p className="font-mono font-semibold uppercase">{ds.granularity}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Version</span>
                <p className="font-mono font-semibold">{ds.datasetVersion}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              <strong>Source:</strong> {ds.sourceOrganization} •{" "}
              <a href={ds.sourceUrl} target="_blank" rel="noreferrer" className="text-[#22D3EE] underline">
                {ds.sourceUrl}
              </a>
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong>Methodology:</strong> {ds.methodology}
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong>Known Limitations:</strong> {ds.limitations}
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              <strong>License:</strong> {ds.license}
            </p>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}

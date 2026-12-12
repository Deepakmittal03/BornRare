"use client";

import React, { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button, GlassCard, Input, Textarea } from "@/components/ui/primitives";
import type { DatasetMetadata } from "@/types/bornrare";

export default function AdminDatasetsPage() {
  const [datasets, setDatasets] = useState<DatasetMetadata[]>([]);
  const [slug, setSlug] = useState("uk-ons-custom");
  const [datasetName, setDatasetName] = useState("");
  const [sourceOrganization, setSourceOrganization] = useState("");
  const [sourceUrl, setSourceUrl] = useState("https://");
  const [countryCode, setCountryCode] = useState("GB");
  const [geographicScope, setGeographicScope] = useState("");
  const [methodology, setMethodology] = useState("Daily live births normalized by calendar exposure.");
  const [license, setLicense] = useState("Open Government Licence v3.0");
  const [limitations, setLimitations] = useState("Covers specified historical coverage window only.");
  const [csvContent, setCsvContent] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const loadDatasets = () => {
    fetch("/api/datasets")
      .then((r) => r.json())
      .then((d) => setDatasets(d.datasets ?? []))
      .catch(() => {});
  };

  useEffect(() => {
    loadDatasets();
  }, []);

  const handleFileRead = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setCsvContent(reader.result);
    };
    reader.readAsText(file);
  };

  const handleImport = async (previewOnly: boolean) => {
    setStatus(null);
    const resp = await fetch("/api/admin/datasets/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slug,
        datasetName,
        sourceOrganization,
        sourceUrl,
        countryCode: countryCode || null,
        geographicScope,
        methodology,
        license,
        limitations,
        csvContent,
        previewOnly,
      }),
    });
    const data = await resp.json();
    if (!resp.ok) {
      setStatus(`Error: ${data.error}`);
      return;
    }
    if (previewOnly) {
      setStatus(
        `Preview valid: ${data.rowCount} daily rows, ${data.metadata.totalBirths.toLocaleString()} births, ${data.calendarDaysCovered} calendar days covered.`
      );
    } else {
      setStatus(`Imported dataset "${data.metadata.datasetName}" successfully!`);
      loadDatasets();
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <GlassCard className="space-y-3">
          <h1 className="font-display text-2xl font-bold">Active Birth Datasets</h1>
          <div className="space-y-2.5">
            {datasets.map((ds) => (
              <div
                key={ds.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] p-3.5 text-xs"
              >
                <div>
                  <p className="font-display text-sm font-bold">{ds.datasetName}</p>
                  <p className="text-[var(--text-secondary)]">
                    {ds.coverageStart} → {ds.coverageEnd} • {ds.totalBirths.toLocaleString("en-US")} births • Country:{" "}
                    {ds.countryCode || "Global/Ref"}
                  </p>
                </div>
                <span className="font-mono text-[11px] text-[#22D3EE]">{ds.slug}</span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="space-y-4">
          <div className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-[#8B5CF6]" />
            <h2 className="font-display text-xl font-bold">Import Validated Daily Birth CSV</h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Required CSV columns: <code>year,month,day,births</code> (or{" "}
            <code>date_of_month</code>). Duplicates are rejected automatically.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="Slug (e.g., uk-ons-1995-2014)" />
            <Input value={datasetName} onChange={(e) => setDatasetName(e.target.value)} placeholder="Dataset Name" />
            <Input value={sourceOrganization} onChange={(e) => setSourceOrganization(e.target.value)} placeholder="Source Organization" />
            <Input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="Source URL" />
            <Input value={countryCode} onChange={(e) => setCountryCode(e.target.value)} placeholder="2-letter ISO Country (e.g., GB)" maxLength={2} />
            <Input value={geographicScope} onChange={(e) => setGeographicScope(e.target.value)} placeholder="Geographic Scope" />
            <Input value={license} onChange={(e) => setLicense(e.target.value)} placeholder="License" />
            <Input value={methodology} onChange={(e) => setMethodology(e.target.value)} placeholder="Methodology" />
          </div>
          <Input value={limitations} onChange={(e) => setLimitations(e.target.value)} placeholder="Known limitations" />

          <Input type="file" accept=".csv,text/csv" onChange={handleFileRead} className="pt-2" />
          <Textarea
            rows={4}
            value={csvContent}
            onChange={(e) => setCsvContent(e.target.value)}
            placeholder="Or paste CSV content (year,month,day,births)..."
            className="font-mono text-xs"
          />

          {status && <p className="text-xs text-[#22D3EE]">{status}</p>}

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => handleImport(true)}>
              Validate &amp; Preview
            </Button>
            <Button onClick={() => handleImport(false)}>Import &amp; Activate</Button>
          </div>
        </GlassCard>
      </div>
    </AdminShell>
  );
}

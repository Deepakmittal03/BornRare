"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, MessageSquare } from "lucide-react";
import { Button, GlassCard, Input, Textarea } from "@/components/ui/primitives";

export default function FeedbackPage() {
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [optionalEmail, setOptionalEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedId(null);
    setLoading(true);
    try {
      const resp = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          message,
          optionalEmail: optionalEmail.trim(),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        setError(data.error || "Unable to submit feedback.");
        return;
      }
      setSubmittedId(data.id);
      setMessage("");
      setOptionalEmail("");
    } catch {
      setError("Network error submitting feedback.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <GlassCard className="space-y-6 p-8">
        <div className="space-y-2">
          <MessageSquare className="h-8 w-8 text-[#8B5CF6]" />
          <h1 className="font-display text-3xl font-bold">Send Feedback</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Report incorrect statistics, suggest a country dataset, or share product feedback.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="fbCategory" className="text-sm font-medium">Category</label>
            <select
              id="fbCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)] px-3 text-sm"
            >
              <option value="general">General Feedback</option>
              <option value="incorrect_statistics">Report Incorrect Statistics</option>
              <option value="feature_request">Suggest Feature / Country Dataset</option>
              <option value="bug_report">Report Bug</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="fbMessage" className="text-sm font-medium">Message</label>
            <Textarea
              id="fbMessage"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share details..."
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="fbEmail" className="text-sm font-medium">
              Email (Optional, if you want a reply)
            </label>
            <Input
              id="fbEmail"
              type="email"
              value={optionalEmail}
              onChange={(e) => setOptionalEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {submittedId && (
            <div className="flex items-center gap-2 rounded-xl border border-[#22C55E]/40 bg-[#22C55E]/10 p-3 text-xs text-[#86EFAC]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Feedback received (Reference ID: {submittedId}). Thank you!</span>
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Submitting..." : "Submit Feedback"}
          </Button>
        </form>
      </GlassCard>
    </div>
  );
}

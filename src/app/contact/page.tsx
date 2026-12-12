import type { Metadata } from "next";
import Link from "next/link";
import { Mail } from "lucide-react";
import { Button, GlassCard } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Contact BornRare",
  description: "Reach out to the BornRare team for dataset inquiries, privacy requests, or support.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <GlassCard className="space-y-5 p-8">
        <Mail className="h-8 w-8 text-[#22D3EE]" />
        <h1 className="font-display text-3xl font-bold">Contact BornRare</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          For dataset suggestions, privacy inquiries, or technical support, submit a message via
          our Feedback portal or contact your configured platform operator address.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/feedback">
            <Button>Open Feedback Form</Button>
          </Link>
          <Link href="/privacy/delete">
            <Button variant="secondary">Request Data Deletion</Button>
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}

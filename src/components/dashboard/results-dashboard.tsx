"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  PhoneCall,
  Share2,
} from "lucide-react";
import { useWorkloadStorage } from "@/hooks/use-workload-storage";
import { optimizePortfolio } from "@/lib/cost-engine/calculator";
import { ReportView } from "@/components/reports/report-view";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";

export function ResultsDashboard() {
  const { workloads, hydrated } = useWorkloadStorage();

  const [email, setEmail] = React.useState("");
  const [companyName, setCompanyName] = React.useState("");
  const [role, setRole] = React.useState("");
  const [monthlySpendBand, setMonthlySpendBand] = React.useState("");
  const [wantsConsultation, setWantsConsultation] = React.useState(false);

  const [savingLead, setSavingLead] = React.useState(false);
  const [saveError, setSaveError] = React.useState<string | null>(null);
  const [savedReportUrl, setSavedReportUrl] = React.useState<string | null>(
    null
  );
  const [emailSentNote, setEmailSentNote] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  // Price-drop signup state (for <$50/mo savings)
  const [alertEmail, setAlertEmail] = React.useState("");
  const [alertStatus, setAlertStatus] = React.useState<string | null>(null);
  const [alertLoading, setAlertLoading] = React.useState(false);

  const computation = React.useMemo(() => {
    try {
      return { result: optimizePortfolio(workloads), error: null };
    } catch (err) {
      return {
        result: null,
        error:
          err instanceof Error ? err.message : "Could not calculate savings.",
      };
    }
  }, [workloads]);

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
            />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  if (computation.error || !computation.result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Unable to Compute Results</CardTitle>
          <CardDescription>
            {computation.error ?? "Please check your workload inputs."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/calculator">
            <Button>
              <ArrowLeft className="h-4 w-4" />
              Back to Workload Calculator
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const result = computation.result;
  const requestVolumes = Object.fromEntries(
    workloads.map((w) => [w.id, w.monthlyRequests])
  );

  const handleSaveWithLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLead(true);
    setSaveError(null);
    setEmailSentNote(null);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          companyName,
          role,
          monthlySpendBand,
          wantsConsultation,
          workloads,
        }),
      });
      const data = (await res.json()) as {
        message?: string;
        publicUrl?: string;
        emailSent?: boolean;
        emailNote?: string;
      };
      if (!res.ok || !data.publicUrl) {
        setSaveError(data.message ?? "Could not save report.");
        return;
      }
      setSavedReportUrl(data.publicUrl);
      setEmailSentNote(
        data.emailSent
          ? `Report link emailed to ${email}.`
          : `Report saved! (Email delivery skipped: ${data.emailNote ?? "not configured"})`
      );
    } catch {
      setSaveError("Network error while saving report.");
    } finally {
      setSavingLead(false);
    }
  };

  const handlePriceDropSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertLoading(true);
    setAlertStatus(null);
    try {
      const res = await fetch("/api/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: alertEmail,
          watchedModels: Array.from(new Set(workloads.map((w) => w.model))),
        }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setAlertStatus(data.message ?? "Could not subscribe.");
        return;
      }
      setAlertStatus(
        "Subscribed! We will notify you when providers drop prices for your stack."
      );
      setAlertEmail("");
    } catch {
      setAlertStatus("Network error while subscribing.");
    } finally {
      setAlertLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!savedReportUrl) return;
    await navigator.clipboard.writeText(savedReportUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Optimization Results
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Deterministic breakdown across {workloads.length} workload
            {workloads.length > 1 ? "s" : ""}.
          </p>
        </div>

        <Link href="/calculator">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Edit Workloads
          </Button>
        </Link>
      </div>

      {/* High-Savings Meterline Consultation CTA (>$1,000/mo) */}
      {result.totalMonthlySavings > 1000 && (
        <Card className="border-emerald-400 bg-slate-900 text-white dark:bg-slate-950">
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                High-Impact Opportunity
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Capture{" "}
                {result.totalMonthlySavings.toLocaleString("en-US", {
                  style: "currency",
                  currency: "USD",
                  maximumFractionDigits: 0,
                })}
                /mo with Meterline
              </h2>
              <p className="mt-1 max-w-xl text-sm text-slate-300">
                Your workloads qualify for Meterline&apos;s committed-use API
                capacity (20% off) and automated quality-safe routing gateway.
              </p>
            </div>
            <a href="#save-and-share">
              <Button
                size="lg"
                onClick={() => setWantsConsultation(true)}
                className="shrink-0"
              >
                <PhoneCall className="h-4 w-4" />
                Book Meterline Call
              </Button>
            </a>
          </CardContent>
        </Card>
      )}

      {/* Low-Savings Honest Message (<$50/mo) */}
      {result.totalMonthlySavings < 50 && (
        <Card className="border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Your Stack Is Already Efficient
            </CardTitle>
            <CardDescription>
              Your estimated savings are under $50/month. We won&apos;t invent
              artificial savings—instead, sign up to get notified when providers
              drop prices for your models.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handlePriceDropSignup}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <Input
                type="email"
                required
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="you@company.com"
                aria-label="Email for price drop notifications"
                className="max-w-sm"
              />
              <Button type="submit" variant="secondary" disabled={alertLoading}>
                {alertLoading ? "Subscribing..." : "Tell me when prices drop"}
              </Button>
            </form>
            {alertStatus && (
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {alertStatus}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <ReportView result={result} requestVolumes={requestVolumes} />

      {/* Post-Results Lead Capture & Public Shareable Report */}
      <Card id="save-and-share" className="border-emerald-200 dark:border-emerald-900">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Share2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            Save &amp; Share Your Report
          </CardTitle>
          <CardDescription>
            Get a permanent public URL to share with your team (your email and
            company name are kept private and stripped from the public page).
          </CardDescription>
        </CardHeader>
        <CardContent>
          {savedReportUrl ? (
            <div className="space-y-4">
              {emailSentNote && (
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
                  {emailSentNote}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Input
                  readOnly
                  value={savedReportUrl}
                  aria-label="Public report URL"
                  className="max-w-lg font-mono text-xs"
                />
                <Button variant="outline" size="md" onClick={handleCopy}>
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copy Link
                    </>
                  )}
                </Button>
                <a href={savedReportUrl} target="_blank" rel="noreferrer">
                  <Button size="md">
                    Open Public Report
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveWithLead} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="lead-email">Work Email *</Label>
                  <Input
                    id="lead-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="lead-company">Company Name (Optional)</Label>
                  <Input
                    id="lead-company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Corp"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="lead-role">Role (Optional)</Label>
                  <Input
                    id="lead-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="CTO / Staff Engineer"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="lead-spend">
                    Monthly LLM Spend Band (Optional)
                  </Label>
                  <Select
                    id="lead-spend"
                    value={monthlySpendBand}
                    onChange={(e) => setMonthlySpendBand(e.target.value)}
                    className="mt-1.5"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="under-500">Under $500 / mo</option>
                    <option value="500-2500">$500 – $2,500 / mo</option>
                    <option value="2500-10000">$2,500 – $10,000 / mo</option>
                    <option value="10000-plus">$10,000+ / mo</option>
                  </Select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={wantsConsultation}
                  onChange={(e) => setWantsConsultation(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                Request a consultation with Meterline on committed capacity &amp;
                routing
              </label>

              {saveError && (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {saveError}
                </p>
              )}

              <Button type="submit" size="lg" disabled={savingLead}>
                {savingLead ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving &amp; Generating Link...
                  </>
                ) : (
                  <>
                    <Mail className="h-4 w-4" />
                    Email Me &amp; Generate Public Report
                  </>
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

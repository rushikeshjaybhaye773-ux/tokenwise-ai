import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy & Data Policy — TokenWise AI",
  description:
    "How TokenWise AI handles your workload inputs, optional lead data, and public shareable reports.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        Privacy &amp; Data Policy
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        TokenWise AI is designed to give you instant LLM cost insights without
        requiring an account.
      </p>

      <div className="mt-8 space-y-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              1. Local-First Workload Inputs
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Your workload lines are stored in your browser&apos;s{" "}
            <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs dark:bg-slate-800">
              LocalStorage
            </code>{" "}
            so your form survives page reloads. Nothing is sent to a database
            unless you explicitly submit a report or use the optional
            plain-English AI intake.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              2. Private Lead Data vs. Public Reports
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            If you choose to save a report or request a Meterline consultation,
            your email address, optional company name, and role are stored in a
            private table. Public shareable report URLs only display workload
            models, request volumes, costs, and recommendations—never email
            addresses or company names.
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              3. Plain-English AI Intake
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            When you use the optional plain-English intake, your description is
            sent to our server-side endpoint to extract structured workload
            fields via the Gemini API. Do not paste secrets, API keys, or
            personally identifiable customer data into the intake box.
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

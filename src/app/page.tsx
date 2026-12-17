import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Cpu,
  Layers,
  Lock,
  ShieldCheck,
  TrendingDown,
} from "lucide-react";
import { PROVIDERS } from "@/lib/pricing/providers";
import { Badge } from "@/components/ui/form-controls";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FaqSection } from "@/components/landing/faq-section";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Describe or enter your workloads",
    description:
      "Add one or more workload lines—support chat, classification, summarization, or coding—with your current model, volume, and token counts.",
    icon: Layers,
  },
  {
    step: "02",
    title: "Deterministic cost & quality analysis",
    description:
      "Our engine applies sequential, non-overlapping levers: quality-safe model downgrades, prompt caching, batch pricing, routing, and committed capacity.",
    icon: Calculator,
  },
  {
    step: "03",
    title: "Review trade-offs & share your report",
    description:
      "See exact monthly and annual savings, compare the top three model alternatives, and generate a clean public report URL without exposing private info.",
    icon: TrendingDown,
  },
];

const BENEFITS = [
  {
    title: "100% deterministic math",
    description:
      "No LLM guesswork in your numbers. Every dollar is computed from verified per-token, cache, and batch rates.",
    icon: Calculator,
  },
  {
    title: "Quality-first recommendations",
    description:
      "Filter alternatives by task type and quality requirement—never get pushed to a cheap model that breaks your use case.",
    icon: ShieldCheck,
  },
  {
    title: "No double-counted levers",
    description:
      "Levers are applied in strict order on remaining eligible spend so caching and batch discounts stay realistic.",
    icon: CheckCircle2,
  },
  {
    title: "Zero login friction",
    description:
      "Run your analysis immediately in the browser. Your workload stays local unless you choose to save a shareable report.",
    icon: Lock,
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white py-16 sm:py-24 dark:border-slate-800 dark:from-slate-950 dark:to-slate-900">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <Badge variant="emerald" className="mb-5">
            Free LLM Cost &amp; Model Optimization Tool
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
            Stop Overpaying for Your LLM APIs
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Discover cheaper AI models, optimize your workloads, and calculate
            realistic API savings in minutes.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/calculator">
              <Button size="lg" className="w-full sm:w-auto">
                Analyze My LLM Costs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <a href="#illustrative-preview">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                See Illustrative Example
              </Button>
            </a>
          </div>

          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            No signup required • Deterministic pricing math • 6 major AI
            providers
          </p>
        </div>
      </section>

      {/* Supported AI Providers */}
      <section
        aria-labelledby="providers-heading"
        className="border-b border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2
            id="providers-heading"
            className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
          >
            Supported AI Providers &amp; Hosted Open-Weight Models
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {PROVIDERS.map((provider) => (
              <div
                key={provider.id}
                className="flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-4 text-center dark:border-slate-800 dark:bg-slate-900"
              >
                <Cpu
                  className="mb-2 h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  {provider.shortName}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Flagship to Smallest
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <div className="text-center">
          <h2
            id="how-it-works-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            How TokenWise AI Works
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Built for engineers and founders who want defensible numbers, not
            hype.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-emerald-400 dark:bg-slate-800">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-400">
                      STEP {item.step}
                    </span>
                  </div>
                  <CardTitle className="mt-4">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Illustrative Savings Preview */}
      <section
        id="illustrative-preview"
        aria-labelledby="preview-heading"
        className="border-y border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-900/50"
      >
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="flex flex-col items-center text-center">
            <Badge variant="amber">Illustrative Example — Sample Workload</Badge>
            <h2
              id="preview-heading"
              className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
            >
              See What Realistic Optimization Looks Like
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Example scenario (illustrative only): a SaaS team running a
              40k/mo customer support bot and a 200k/mo nightly ticket tagging
              job on frontier models.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Illustrative Current Spend
                </p>
                <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                  $1,840
                  <span className="text-sm font-normal text-slate-500">
                    /mo
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  All requests routed to frontier models with uncached system
                  prompts.
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-300 dark:border-emerald-800">
              <CardHeader>
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Illustrative Optimized Spend
                </p>
                <p className="mt-1 text-3xl font-bold text-emerald-600 dark:text-emerald-400">
                  $610
                  <span className="text-sm font-normal text-slate-500">
                    /mo
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Mid-tier downgrade on tagging + prompt caching + batching +
                  20% committed capacity.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-slate-900 text-white dark:bg-slate-950">
              <CardHeader>
                <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
                  Illustrative Annual Savings
                </p>
                <p className="mt-1 text-3xl font-bold text-white">
                  $14,760
                  <span className="text-sm font-normal text-slate-400">
                    /yr (67%)
                  </span>
                </p>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-slate-300">
                  Run your own numbers in the calculator to see your actual
                  breakdown.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section
        aria-labelledby="benefits-heading"
        className="mx-auto max-w-6xl px-4 py-16 sm:px-6"
      >
        <div className="text-center">
          <h2
            id="benefits-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
          >
            Why Teams Trust TokenWise AI
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <Icon
                  className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                  {benefit.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <div className="border-t border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
        <FaqSection />
      </div>

      {/* Bottom CTA */}
      <section className="border-t border-slate-200 bg-slate-900 py-14 text-center text-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to audit your LLM API bill?
          </h2>
          <p className="mt-2 text-sm text-slate-300">
            Enter your workloads in under two minutes and get a transparent,
            line-by-line savings breakdown.
          </p>
          <div className="mt-6">
            <Link href="/calculator">
              <Button size="lg">
                Analyze My LLM Costs
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

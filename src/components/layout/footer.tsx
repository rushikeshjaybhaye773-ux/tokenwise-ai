import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-10 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            TokenWise AI — LLM Cost Optimizer
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Built for Meterline (fictional company). Deterministic cost math; no
            login required.
          </p>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400"
        >
          <Link
            href="/"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Home
          </Link>
          <Link
            href="/calculator"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Workload Calculator
          </Link>
          <Link
            href="/privacy"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Privacy &amp; Data Policy
          </Link>
        </nav>
      </div>
    </footer>
  );
}

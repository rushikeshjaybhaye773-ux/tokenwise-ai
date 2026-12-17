"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  question: string;
  answer: string;
}

export const LANDING_FAQS: FaqItem[] = [
  {
    question: "Is my data stored?",
    answer:
      "Workload inputs stay in your browser's LocalStorage until you explicitly choose to save and share a report. If you enter your email to save a report, your email and optional company details are stored privately and stripped from any public report URL.",
  },
  {
    question: "How accurate is this?",
    answer:
      "All cost math is 100% deterministic using published provider token rates, cache read/write pricing, and batch discounts verified against official pricing pages. Savings from model downgrades and routing are estimates based on your stated quality tier and task type.",
  },
  {
    question: "Do you use AI to calculate my savings?",
    answer:
      "No. AI is used only as an optional helper to parse plain-English descriptions into structured workload fields that you review and edit first. Every cost calculation, lever interaction, and model recommendation runs in deterministic TypeScript code.",
  },
  {
    question: "Which LLM providers and models are supported?",
    answer:
      "TokenWise AI covers six major provider ecosystems: OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and hosted open-weight models (such as Llama and Qwen on Groq or Together), including flagship, mid-tier, and smallest models for each.",
  },
  {
    question: "Do I need an account or API key to use TokenWise AI?",
    answer:
      "No login or API key is required. You can analyze your workloads and view your full optimization breakdown immediately for free. We only ask for your email after you see your results if you want to save or share the report.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto max-w-4xl px-4 py-16 sm:px-6"
    >
      <div className="text-center">
        <h2
          id="faq-heading"
          className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white"
        >
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Clear answers on pricing accuracy, data privacy, and how recommendations
          work.
        </p>
      </div>

      <div className="mt-10 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
        {LANDING_FAQS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question} className="p-5 sm:p-6">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left font-medium text-slate-900 dark:text-white cursor-pointer"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={cn(
                    "h-5 w-5 shrink-0 text-slate-500 transition-transform",
                    isOpen && "rotate-180"
                  )}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

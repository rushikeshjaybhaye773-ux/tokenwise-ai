"use client";

import * as React from "react";
import type { WorkloadLine } from "@/types/workload";

const STORAGE_KEY = "tokenwise-workloads-v1";

export function generateWorkloadId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `wl-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `wl-${Math.floor(Math.random() * 1_000_000)}`;
}

export function createEmptyWorkloadLine(index = 1): WorkloadLine {
  return {
    id: generateWorkloadId(),
    name: `Workload ${index}`,
    provider: "openai",
    model: "gpt-4o",
    monthlyRequests: 50000,
    avgInputTokens: 1200,
    avgOutputTokens: 350,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPct: 40,
    batchEligiblePct: 0,
  };
}

export const SAMPLE_WORKLOADS: WorkloadLine[] = [
  {
    id: "sample-support-bot",
    name: "Customer Support Chatbot",
    provider: "openai",
    model: "gpt-4o",
    monthlyRequests: 40000,
    avgInputTokens: 1800,
    avgOutputTokens: 400,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPct: 60,
    batchEligiblePct: 0,
  },
  {
    id: "sample-ticket-tagging",
    name: "Nightly Ticket Classification",
    provider: "anthropic",
    model: "claude-sonnet-4",
    monthlyRequests: 200000,
    avgInputTokens: 600,
    avgOutputTokens: 80,
    taskType: "classification-extraction",
    qualityRequirement: "cheapest-that-works",
    repeatedPrefixPct: 30,
    batchEligiblePct: 100,
  },
];

const DEFAULT_WORKLOADS: WorkloadLine[] = [
  {
    id: "wl-default-1",
    name: "Workload 1",
    provider: "openai",
    model: "gpt-4o",
    monthlyRequests: 50000,
    avgInputTokens: 1200,
    avgOutputTokens: 350,
    taskType: "chat",
    qualityRequirement: "good-enough",
    repeatedPrefixPct: 40,
    batchEligiblePct: 0,
  },
];

let cachedRaw: string | null = null;
let cachedParsed: WorkloadLine[] = DEFAULT_WORKLOADS;
const storageListeners = new Set<() => void>();

function emitStorageChange() {
  for (const listener of storageListeners) {
    listener();
  }
}

function subscribeWorkloads(callback: () => void) {
  storageListeners.add(callback);
  return () => {
    storageListeners.delete(callback);
  };
}

function getWorkloadsSnapshot(): WorkloadLine[] {
  if (typeof window === "undefined") return DEFAULT_WORKLOADS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedParsed = parsed as WorkloadLine[];
        return cachedParsed;
      }
    }
  } catch {
    // Ignore corrupted localStorage
  }
  cachedParsed = DEFAULT_WORKLOADS;
  return cachedParsed;
}

function getServerWorkloadsSnapshot(): WorkloadLine[] {
  return DEFAULT_WORKLOADS;
}

const emptySubscribe = () => () => {};

export function useWorkloadStorage() {
  const workloads = React.useSyncExternalStore(
    subscribeWorkloads,
    getWorkloadsSnapshot,
    getServerWorkloadsSnapshot
  );

  const hydrated = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const setWorkloads = React.useCallback(
    (updater: React.SetStateAction<WorkloadLine[]>) => {
      const current = getWorkloadsSnapshot();
      const next = typeof updater === "function" ? updater(current) : updater;
      try {
        const serialized = JSON.stringify(next);
        window.localStorage.setItem(STORAGE_KEY, serialized);
        cachedRaw = serialized;
        cachedParsed = next;
      } catch {
        // Ignore storage quota errors
      }
      emitStorageChange();
    },
    []
  );

  return { workloads, setWorkloads, hydrated };
}

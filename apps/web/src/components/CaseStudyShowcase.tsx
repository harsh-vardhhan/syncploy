"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRight, Pause, Play, ArrowRight } from "lucide-react";

type StoryId = "cost" | "loop" | "diff" | "latency";

interface StorySlide {
  id: StoryId;
  tabLabel: string;
  org: string;
  headline: string;
  summary: string;
}

const STORIES: StorySlide[] = [
  {
    id: "cost",
    tabLabel: "Cost & blast radius",
    org: "EHR ANNOTATION PLATFORM · AWS AP-SOUTH-1",
    headline: "A public clinical AI backend running for $0.42/mo",
    summary:
      "Replaced 600+ lines of legacy AWS SAM YAML with pure TypeScript constructs across 11 services. Concurrency caps and a DDoS circuit breaker bound worst-case monthly liability to $4.80 with $0.00 idle server cost.",
  },
  {
    id: "loop",
    tabLabel: "Infinite loop shield",
    org: "AST COMPILER VERIFICATION · <1MS",
    headline: "Halting self-amplifying stream loops before deploy",
    summary:
      "AI coding agents routinely wire stream or queue consumers that write back into their own trigger source. Syncploy inspects the AST locally in under a millisecond and blocks cyclic mutations before CloudFormation runs.",
  },
  {
    id: "diff",
    tabLabel: "Zero replacement",
    org: "BROWNFIELD MIGRATION · PR #227 → #242",
    headline: "1:1 CloudFormation parity without touching production data",
    summary:
      "Migrated an active HIPAA-compliant stack with patient DynamoDB encounters and WORM ObjectLock audit buckets. Running syncploy diff --check-replacement guaranteed zero stateful resource replacements.",
  },
  {
    id: "latency",
    tabLabel: "Cold start & ingress",
    org: "FUNCTION URL INGRESS · BUN RUNTIME",
    headline: "Sub-50ms compute latency with zero API Gateway markup",
    summary:
      "Direct Lambda Function URL ingress removes API Gateway hops and per-million request taxes while preserving strict concurrency throttling, SQS DLQ redrive policies, and 14-day log expiration.",
  },
];

function CostBlastRadiusVisual() {
  const rows = [
    {
      name: "EhrBackendFunction",
      detail: "Function URL · concurrency: 2",
      value: "$0 gateway fee",
    },
    {
      name: "EhrTable",
      detail: "DynamoDB PAY_PER_REQUEST",
      value: "$0.00 idle",
    },
    {
      name: "EhrAnnotationQueue",
      detail: "180s visibility · DLQ maxReceive: 3",
      value: "Bounded retries",
    },
    {
      name: "EhrLambdaKillSwitch",
      detail: "Auto-throttles >2,000 req/min",
      value: "DDoS circuit breaker",
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full text-left">
      {/* 3-metric hairline summary */}
      <div className="grid grid-cols-3 border border-border rounded-lg divide-x divide-border mb-5">
        <div className="p-3 sm:p-3.5">
          <div className="text-[11px] text-subtle mb-1">Live spend</div>
          <div className="font-mono text-[17px] sm:text-[20px] font-medium text-[#0155BF] dark:text-[#4CA8F5]">
            $0.42/mo
          </div>
        </div>
        <div className="p-3 sm:p-3.5">
          <div className="text-[11px] text-subtle mb-1">DDoS ceiling</div>
          <div className="font-mono text-[17px] sm:text-[20px] font-medium text-foreground">
            $4.80 max
          </div>
        </div>
        <div className="p-3 sm:p-3.5">
          <div className="text-[11px] text-subtle mb-1">Idle servers</div>
          <div className="font-mono text-[17px] sm:text-[20px] font-medium text-foreground">
            $0.00
          </div>
        </div>
      </div>

      {/* Guardrail ledger */}
      <div className="border-t border-border divide-y divide-border text-[13px]">
        {rows.map((row) => (
          <div
            key={row.name}
            className="py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="font-mono text-[12px] font-medium text-foreground truncate">
                {row.name}
              </div>
              <div className="text-[12px] text-muted truncate">
                {row.detail}
              </div>
            </div>
            <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-surface text-[11px] font-mono text-muted">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LoopShieldVisual() {
  return (
    <div className="flex flex-col justify-between h-full text-left space-y-4">
      {/* Blocked Cycle vs Safe DAG */}
      <div className="space-y-3">
        <div className="p-3.5 rounded-lg border border-[#EF402C]/30 bg-[#EF402C]/[0.03]">
          <div className="flex items-center justify-between text-[11px] font-mono mb-2.5">
            <span className="text-[#EF402C] font-medium">
              BLOCKED · CYCLIC STREAM MUTATION
            </span>
            <span className="text-subtle">0.4ms AST</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-foreground">
            <span className="px-2 py-0.5 rounded bg-background border border-border">
              EhrTable
            </span>
            <ArrowRight className="h-3 w-3 text-[#EF402C]" />
            <span className="px-2 py-0.5 rounded bg-background border border-border">
              StreamWorker
            </span>
            <ArrowRight className="h-3 w-3 text-[#EF402C]" />
            <span className="px-2 py-0.5 rounded border border-[#EF402C]/50 text-[#EF402C]">
              EhrTable.put()
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-lg border border-[#0387E7]/30 bg-[#0387E7]/[0.03]">
          <div className="flex items-center justify-between text-[11px] font-mono mb-2.5">
            <span className="text-[#0155BF] dark:text-[#4CA8F5] font-medium">
              VERIFIED · ACYCLIC PIPELINE
            </span>
            <span className="text-subtle">0 loops</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-foreground">
            <span className="px-2 py-0.5 rounded bg-background border border-border">
              DocumentsBucket
            </span>
            <ArrowRight className="h-3 w-3 text-[#0387E7]" />
            <span className="px-2 py-0.5 rounded bg-background border border-border">
              AnnotationQueue
            </span>
            <ArrowRight className="h-3 w-3 text-[#0387E7]" />
            <span className="px-2 py-0.5 rounded bg-background border border-border">
              EhrTable
            </span>
          </div>
        </div>
      </div>

      {/* Compiler Diagnostic Output */}
      <div className="p-3.5 rounded-lg bg-surface font-mono text-[11px] leading-[1.6] text-muted">
        <div className="text-[#EF402C]">
          ✖ [ERR_RECURSIVE_LOOP] Stream &apos;worker&apos; writes to &apos;EhrTable&apos;
        </div>
        <div>
          = help: Route side-effects to a downstream queue or separate table.
        </div>
      </div>
    </div>
  );
}

function ZeroReplacementVisual() {
  const resources = [
    { id: "EhrTable", type: "AWS::DynamoDB::Table", action: "EQUAL" },
    { id: "DocumentsBucket", type: "AWS::S3::Bucket", action: "EQUAL" },
    {
      id: "EhrAuditLogsBucket",
      type: "S3 ObjectLock (WORM)",
      action: "EQUAL",
    },
    { id: "EhrBackendFunction", type: "AWS::Lambda::Function", action: "UPDATE" },
    {
      id: "EhrAnnotationWorkerRole",
      type: "AWS::IAM::Role",
      action: "UPDATE",
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full text-left">
      <div>
        <div className="px-3 py-2 rounded-lg bg-surface font-mono text-[11px] text-foreground mb-3 truncate">
          $ syncploy diff --against template.yaml --check-replacement
        </div>

        <div className="border-t border-border divide-y divide-border">
          {resources.map((res) => (
            <div
              key={res.id}
              className="py-2 flex items-center justify-between gap-2 text-[12px]"
            >
              <div className="min-w-0">
                <span className="font-mono font-medium text-foreground">
                  {res.id}
                </span>
                <span className="ml-2 text-[11px] text-subtle hidden sm:inline">
                  {res.type}
                </span>
              </div>
              <span
                className={`shrink-0 px-2 py-0.5 rounded-full font-mono text-[10px] font-medium ${
                  res.action === "EQUAL"
                    ? "bg-[#0E9972]/10 text-[#0E9972]"
                    : "bg-surface text-muted"
                }`}
              >
                {res.action}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-3 mt-2 border-t border-border flex items-center justify-between text-[11px] font-mono text-muted">
        <span>! 0 to replace · 9 unchanged</span>
        <span className="text-[#0E9972] font-medium">PASSED</span>
      </div>
    </div>
  );
}

function LatencyVisual() {
  const bars = [
    {
      label: "Function URL (Bun)",
      ms: 48,
      widthPct: 20,
      note: "<50ms · $0 gateway fee",
      highlight: true,
    },
    {
      label: "API Gateway v2 + Lambda",
      ms: 115,
      widthPct: 48,
      note: "~115ms · +$1.00/M reqs",
      highlight: false,
    },
    {
      label: "VPC Lambda + NAT",
      ms: 240,
      widthPct: 100,
      note: "~240ms · +$32/mo NAT",
      highlight: false,
    },
  ];

  return (
    <div className="flex flex-col justify-between h-full text-left space-y-5">
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[11px] font-mono text-subtle">
          <span>P95 INGRESS COMPUTE LATENCY</span>
          <span>0ms — 240ms</span>
        </div>

        <div className="space-y-3.5">
          {bars.map((bar) => (
            <div key={bar.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span
                  className={
                    bar.highlight
                      ? "font-medium text-foreground"
                      : "text-muted"
                  }
                >
                  {bar.label}
                </span>
                <span className="font-mono text-[11px] text-subtle">
                  {bar.note}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-surface overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    bar.highlight
                      ? "bg-[#0387E7]"
                      : "bg-[#C7C7C4] dark:bg-[#4B4D56]"
                  }`}
                  style={{ width: `${bar.widthPct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted">
        <span>Client → Function URL (concurrency: 2) → EhrTable</span>
        <span className="text-[#0155BF] dark:text-[#4CA8F5]">
          ap-south-1 live
        </span>
      </div>
    </div>
  );
}

export function CaseStudyShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STORIES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused]);

  const story = STORIES[activeIndex]!;

  return (
    <section
      id="showcase"
      className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      {/* Section Heading */}
      <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-center text-foreground mb-7">
        Proven in live production
      </h2>

      {/* Centered Pill Tabs */}
      <div
        role="tablist"
        aria-label="Production showcase dimensions"
        className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-8"
      >
        {STORIES.map((item, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveIndex(idx)}
              className={`px-4 py-1.5 rounded-full text-[14px] transition-colors ${
                isActive
                  ? "bg-surface text-foreground font-medium"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {item.tabLabel}
            </button>
          );
        })}
      </div>

      {/* Single Clean Hairline Split Card */}
      <div className="rounded-[10px] border border-border bg-background overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Semantically Grounded Engineering Visual */}
          <div className="lg:col-span-6 p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-border">
            {story.id === "cost" && <CostBlastRadiusVisual />}
            {story.id === "loop" && <LoopShieldVisual />}
            {story.id === "diff" && <ZeroReplacementVisual />}
            {story.id === "latency" && <LatencyVisual />}
          </div>

          {/* Right: Editorial Summary */}
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6 text-left">
            <div className="space-y-4">
              <div className="text-[11px] font-mono tracking-[0.06em] uppercase text-subtle">
                {story.org}
              </div>

              <h3 className="font-serif font-normal text-[22px] sm:text-[26px] leading-[1.24] text-foreground">
                {story.headline}
              </h3>

              <p className="text-[15px] leading-[1.6] text-muted">
                {story.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-[14px]">
              <Link
                href="/docs/ehr-backend-case-study"
                className="inline-flex items-center gap-1 text-foreground hover:text-muted transition-colors group"
              >
                <span>Read case study</span>
                <ChevronRight className="h-3.5 w-3.5 text-subtle group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/live"
                className="inline-flex items-center gap-1 text-muted hover:text-foreground transition-colors group"
              >
                <span>Live topology</span>
                <ChevronRight className="h-3.5 w-3.5 text-subtle group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="https://github.com/harsh-vardhhan/EHR-backend/pull/227"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted hover:text-foreground transition-colors group"
              >
                <span>PR #227</span>
                <ChevronRight className="h-3.5 w-3.5 text-subtle group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Minimalist Carousel Controls */}
      <div className="mt-5 flex items-center justify-center gap-3">
        <div className="flex items-center gap-1.5">
          {STORIES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${item.tabLabel}`}
              className={`h-1.5 rounded-full transition-all ${
                idx === activeIndex
                  ? "w-7 bg-foreground"
                  : "w-2.5 bg-border hover:bg-subtle"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "Play story carousel" : "Pause story carousel"}
          className="h-7 w-7 rounded-full border border-border flex items-center justify-center text-muted hover:text-foreground hover:bg-surface transition-colors"
        >
          {paused ? (
            <Play className="h-3 w-3 fill-current" />
          ) : (
            <Pause className="h-3 w-3" />
          )}
        </button>
      </div>
    </section>
  );
}

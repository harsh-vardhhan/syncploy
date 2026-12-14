"use client";

import React, { useState } from "react";
import {
  Gauge,
  RefreshCw,
  Clock,
  Trash2,
  Timer,
  Layers,
  SearchX,
  Wallet,
  Bot,
  FileCode,
  Sparkles,
  Terminal,
  ShieldCheck,
  Lock,
  EyeOff,
  CheckCircle2,
  GitBranch,
  FileCheck2,
} from "lucide-react";

type TabId = "safety" | "agents" | "trust";

interface FeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const TABS: { id: TabId; label: string; items: FeatureItem[] }[] = [
  {
    id: "safety",
    label: "Safety rails",
    items: [
      {
        icon: <Gauge className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Bounded concurrency",
        description:
          "Compile-time concurrency limits on public Function URLs mathematically cap worst-case DDoS compute liability.",
      },
      {
        icon: <RefreshCw className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Infinite loop shield",
        description:
          "Detects self-referencing stream triggers (Table → Stream → Table) in <1ms before your agent deploys.",
      },
      {
        icon: <Clock className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Auto-expiring logs",
        description:
          "Every synthesized handler automatically gets 14-day CloudWatch log retention so forgotten prototypes never bleed.",
      },
      {
        icon: <Trash2 className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "S3 multipart cleanup",
        description:
          "Buckets automatically abort incomplete multipart uploads after 7 days to prevent silent orphaned storage fees.",
      },
      {
        icon: <Timer className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "SQS timeout invariants",
        description:
          "Enforces visibilityTimeout ≥ 6× consumer timeout so slow workers never trigger duplicate message storms.",
      },
      {
        icon: <Layers className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Mandatory dead-letter queues",
        description:
          "Active queues require bounded redrive policies (maxReceiveCount) to stop infinite poison-pill Lambda retries.",
      },
      {
        icon: <SearchX className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "No table scans in request paths",
        description:
          "Blocks O(N) table.scan() calls inside API handlers and guides agents to indexed DynamoDB queries.",
      },
      {
        icon: <Wallet className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "In-code budget ceilings",
        description:
          "Declare stack-scoped spending alerts directly in TypeScript via new Budget() constructs.",
      },
    ],
  },
  {
    id: "agents",
    label: "AI agent workflow",
    items: [
      {
        icon: <Bot className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Token-optimized llms.txt",
        description:
          "Point Claude Code, Cursor, or Antigravity to /llms.txt so the agent loads every construct invariant in one pass.",
      },
      {
        icon: <FileCode className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Single-file app.ts",
        description:
          "Infrastructure and runtime handlers live side-by-side in TypeScript—no context-switching across YAML or HCL.",
      },
      {
        icon: <Sparkles className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Self-healing diagnostics",
        description:
          "Every compiler error emits structured error codes and exact remediation hints so agents fix issues autonomously.",
      },
      {
        icon: <Terminal className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Sub-millisecond AST audit",
        description:
          "70 static rules validate architecture, permissions, and cost invariants locally before touching AWS.",
      },
      {
        icon: <GitBranch className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Brownfield stack adoption",
        description:
          "Adopt existing SAM or CloudFormation stacks safely with zero-replacement diff verification.",
      },
      {
        icon: <FileCheck2 className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Official Antigravity plugin",
        description:
          "Pre-packaged rules and skills keep agent-generated backends compliant across every edit.",
      },
    ],
  },
  {
    id: "trust",
    label: "Zero-trust supply chain",
    items: [
      {
        icon: <EyeOff className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "100% offline compiler",
        description:
          "AST inspection and CloudFormation synthesis run entirely in-memory with zero outbound telemetry.",
      },
      {
        icon: <Lock className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Zero lifecycle scripts",
        description:
          "Published packages contain zero postinstall or preinstall hooks, eliminating install-time execution risk.",
      },
      {
        icon: <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Zero intermediary proxy",
        description:
          "Syncploy compiles to vanilla AWS CloudFormation and deploys straight to your AWS account using your credentials.",
      },
      {
        icon: <CheckCircle2 className="h-[18px] w-[18px]" strokeWidth={1.5} />,
        title: "Official @aws-sdk/* only",
        description:
          "@syncploy/sdk depends exclusively on official AWS SDK v3 clients—zero unverified micro-package chains.",
      },
    ],
  },
];

export function Features() {
  const [activeTab, setActiveTab] = useState<TabId>("safety");
  const currentTab = TABS.find((t) => t.id === activeTab) ?? TABS[0]!;

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-center text-foreground mb-7">
        Compile-time cloud safety rails
      </h2>

      {/* Centered Pill Tabs */}
      <div
        role="tablist"
        aria-label="Syncploy capabilities"
        className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-10"
      >
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-full text-[14px] transition-colors ${
                isActive
                  ? "bg-surface text-foreground font-medium"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 2-Column Hairline-Divided Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-t border-border">
        {currentTab.items.map((item, idx) => (
          <div
            key={item.title}
            className={`py-7 px-2 sm:px-7 border-b border-border flex flex-col gap-3 text-left ${
              idx % 2 === 0 ? "md:border-r md:border-r-border" : ""
            }`}
          >
            <div className="text-foreground">{item.icon}</div>
            <div>
              <h3 className="text-[16px] font-medium text-foreground mb-1">
                {item.title}
              </h3>
              <p className="text-[14px] leading-[1.55] text-muted">
                {item.description}
              </p>
            </div>
          </div>
        ))}
        {currentTab.items.length % 2 === 1 && (
          <div className="hidden md:block border-b border-border" />
        )}
      </div>
    </section>
  );
}

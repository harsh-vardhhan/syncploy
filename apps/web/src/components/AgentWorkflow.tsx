"use client";

import React from "react";
import { WorkflowGlyph } from "./LatticeArtwork";

const STEPS = [
  {
    variant: "code" as const,
    name: "app.ts",
    description:
      "Declare APIs, DynamoDB tables, queues, and budget caps side-by-side in one TypeScript file.",
  },
  {
    variant: "build" as const,
    name: "syncploy build",
    description:
      "Inspects your AST in <1ms, halting infinite stream loops, missing DLQs, and uncapped concurrency.",
  },
  {
    variant: "diff" as const,
    name: "syncploy diff",
    description:
      "Compares against live CloudFormation with replacement checks so stateful tables are never recreated.",
  },
  {
    variant: "policy" as const,
    name: "syncploy policy",
    description:
      "Synthesizes exact least-privilege IAM policies from your SDK calls with zero wildcard rights.",
  },
];

export function AgentWorkflow() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-center text-foreground mb-12 sm:mb-14">
        How Syncploy works
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-border/60 lg:border-y-0 divide-y sm:divide-y-0 lg:divide-x divide-border">
        {STEPS.map((step) => (
          <div
            key={step.name}
            className="flex flex-col items-center text-center px-6 py-8 lg:py-4"
          >
            <div className="mb-5">
              <WorkflowGlyph variant={step.variant} />
            </div>
            <h3 className="font-mono text-[15px] font-medium text-foreground mb-2">
              {step.name}
            </h3>
            <p className="text-[14px] leading-[1.55] text-muted max-w-[230px]">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

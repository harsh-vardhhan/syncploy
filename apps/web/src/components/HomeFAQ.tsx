"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, X, ChevronRight } from "lucide-react";
import { ThreeDotMotif } from "./LatticeArtwork";

const FAQS = [
  {
    q: "How does Syncploy prevent runaway AWS bills from AI coding agents?",
    a: "Syncploy runs 70 static AST checks before deployment. It enforces concurrency ceilings on public Function URLs, halts self-amplifying stream loops (such as Table → Stream → Table mutations), requires SQS dead-letter queues and 6× visibility timeout ratios, and synthesizes 14-day CloudWatch log retention and 7-day S3 multipart cleanup automatically.",
    link: { href: "/docs/safety-rails", label: "Explore all 70 safety rules" },
  },
  {
    q: "Does Syncploy work with Claude Code, Cursor, and Antigravity?",
    a: "Yes. Syncploy ships a token-optimized /llms.txt and /llms-full.txt specification alongside an official Antigravity plugin. Agents write infrastructure and handlers in a single TypeScript file and self-heal directly from deterministic compiler error codes.",
    link: { href: "/docs/quickstart", label: "Read the quickstart" },
  },
  {
    q: "Is there any hosted runtime, proxy, or vendor lock-in?",
    a: "None. Syncploy compiles locally in <1ms to standard AWS CloudFormation templates and deploys directly into your AWS account using your own IAM credentials. Your production traffic never touches a Syncploy server.",
    link: { href: "/docs/security", label: "Read the security spec" },
  },
  {
    q: "Can I adopt an existing AWS SAM or CloudFormation stack without data loss?",
    a: "Yes. You can map existing DynamoDB tables, Cognito user pools, and S3 compliance buckets into Syncploy constructs and run syncploy diff --check-replacement to guarantee zero stateful resource replacements.",
    link: {
      href: "/docs/brownfield-adoption",
      label: "Read the brownfield adoption guide",
    },
  },
  {
    q: "How is the $0.42/mo production EHR showcase verified?",
    a: "The EHR Annotation Platform runs in AWS ap-south-1 across 11 services using pure TypeScript Syncploy constructs with Function URL ingress (concurrency: 5), SQS redrive queues, and DynamoDB on-demand billing. You can inspect its architecture and sanitized telemetry in the Live Showroom.",
    link: { href: "/live", label: "Open the Live Showroom" },
  },
];

export function HomeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      {/* Centered Bottom CTA */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        <div className="mb-6">
          <ThreeDotMotif />
        </div>

        <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-foreground mb-7">
          Ship AWS backends without the guesswork
        </h2>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/docs"
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-surface hover:bg-surface-hover text-foreground text-[14px] font-medium transition-colors"
          >
            Get started
          </Link>
          <Link
            href="/live"
            className="inline-flex items-center gap-1 text-[14px] text-foreground hover:text-muted transition-colors group"
          >
            <span>Explore live showroom</span>
            <ChevronRight className="h-3.5 w-3.5 text-subtle group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Single-Column Hairline FAQ Accordion */}
      <section className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
        <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-center text-foreground mb-10">
          FAQs
        </h2>

        <div className="border-t border-border divide-y divide-border">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 text-left text-[15px] sm:text-[16px] text-foreground hover:text-muted transition-colors"
                >
                  <span>{item.q}</span>
                  <span className="text-subtle shrink-0">
                    {isOpen ? (
                      <X className="h-4 w-4" strokeWidth={1.5} />
                    ) : (
                      <Plus className="h-4 w-4" strokeWidth={1.5} />
                    )}
                  </span>
                </button>

                {isOpen && (
                  <div className="pt-3 pr-8 font-serif text-[15px] sm:text-[16px] leading-[1.65] text-muted space-y-2">
                    <p>{item.a}</p>
                    {item.link && (
                      <p>
                        <Link
                          href={item.link.href}
                          className="text-foreground underline underline-offset-4 decoration-border hover:decoration-foreground transition-colors"
                        >
                          {item.link.label}
                        </Link>
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { TriangleMotif } from "./LatticeArtwork";

const SECURITY_ITEMS = [
  {
    title: "Your AWS account, directly",
    description:
      "Syncploy compiles to standard CloudFormation templates and deploys directly with your AWS credentials—never through a hosted proxy.",
  },
  {
    title: "Least-privilege IAM synthesis",
    description:
      "Generates scoped IAM policies directly from AST method calls so CI/CD runners and Lambdas never receive wildcard admin rights.",
  },
  {
    title: "Zero telemetry & offline AST",
    description:
      "All 70 static checks execute locally in-memory in under a millisecond with zero outbound network requests.",
  },
  {
    title: "Zero install lifecycle hooks",
    description:
      "No postinstall or preinstall scripts anywhere in @syncploy/sdk or the compiler CLI, hardening developer and CI environments.",
  },
  {
    title: "HIPAA-ready data boundaries",
    description:
      "Supports KMS customer-managed encryption, S3 ObjectLock retention, and masked public telemetry in the Live Showroom.",
  },
  {
    title: "Zero replacement protection",
    description:
      "syncploy diff --check-replacement blocks accidental DynamoDB table or S3 bucket replacements prior to deployment.",
  },
];

export function SecurityTrust() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="mb-5">
        <TriangleMotif />
      </div>

      <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-center text-foreground mb-12">
        Enterprise-grade security and privacy
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 border-t border-border">
        {SECURITY_ITEMS.map((item, idx) => (
          <div
            key={item.title}
            className={`py-7 px-2 sm:px-7 border-b border-border text-left ${
              idx % 2 === 0 ? "md:border-r md:border-r-border" : ""
            }`}
          >
            <h3 className="text-[16px] font-medium text-foreground mb-1.5">
              {item.title}
            </h3>
            <p className="text-[14px] leading-[1.55] text-muted">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center">
        <Link
          href="/docs/security"
          className="inline-flex items-center gap-1 px-5 py-2 rounded-full bg-surface hover:bg-surface-hover text-[14px] font-medium text-foreground transition-colors group"
        >
          <span>Read security specification</span>
          <ChevronRight className="h-3.5 w-3.5 text-subtle group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </section>
  );
}

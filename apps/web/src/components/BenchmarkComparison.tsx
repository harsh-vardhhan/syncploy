"use client";

import React from "react";
import Link from "next/link";
import { TriangleMotif } from "./LatticeArtwork";

const ECONOMICS_METRICS = [
  {
    label: "Idle compute",
    metric: "$0.00 / mo",
    detail:
      "Pure scale-to-zero AWS Lambda and DynamoDB on-demand—no idle NAT gateways or always-on containers.",
    href: "/docs/introduction",
  },
  {
    label: "Ingress & bandwidth",
    metric: "$0.09 / GB",
    detail:
      "Wholesale AWS egress via direct Function URLs with zero API Gateway or PaaS bandwidth markups.",
    href: "/docs/construct-api",
  },
  {
    label: "Live EHR benchmark",
    metric: "$0.42 / mo",
    detail:
      "Real 11-service HIPAA-ready backend running in AWS ap-south-1 with a $4.80 hard DDoS blast-radius cap.",
    href: "/live",
  },
];

const COMPARISONS = [
  {
    dimension: "Monthly base cost",
    paas: "$20–$200/mo minimums",
    rawAws: "$0 until idle NAT/EC2 leaks",
    syncploy: "$0.00 true scale-to-zero",
  },
  {
    dimension: "Bandwidth markup",
    paas: "10×–50× ($0.15–$0.40/GB)",
    rawAws: "$0.09/GB AWS retail",
    syncploy: "$0.09/GB ($0 gateway tax)",
  },
  {
    dimension: "DDoS & scale protection",
    paas: "Uncapped overage bills",
    rawAws: "1,000+ unreserved Lambdas",
    syncploy: "Compile-time concurrency caps",
  },
  {
    dimension: "Event recursion loops",
    paas: "Unchecked at build time",
    rawAws: "Runs until billing alert",
    syncploy: "Halted in <1ms AST check",
  },
  {
    dimension: "AI agent workflow",
    paas: "Vendor-locked dashboards",
    rawAws: "Multi-file CDK/YAML drift",
    syncploy: "Single app.ts + llms.txt",
  },
  {
    dimension: "Cloud ownership",
    paas: "Proprietary runtime",
    rawAws: "Full, high complexity",
    syncploy: "100% vanilla CloudFormation",
  },
];

export function BenchmarkComparison() {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="mb-5">
        <TriangleMotif />
      </div>

      <h2 className="font-serif font-normal text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.015em] text-center text-foreground mb-12">
        Economics that follow your usage
      </h2>

      {/* 3-Column Hairline Economics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 border-y border-border divide-y md:divide-y-0 md:divide-x divide-border mb-14">
        {ECONOMICS_METRICS.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="p-7 text-left hover:bg-surface/40 transition-colors flex flex-col justify-between gap-4"
          >
            <div>
              <div className="text-[13px] text-subtle mb-3">{item.label}</div>
              <div className="text-[28px] sm:text-[32px] font-medium tracking-tight text-foreground">
                {item.metric}
              </div>
            </div>
            <p className="text-[14px] leading-[1.55] text-muted">
              {item.detail}
            </p>
          </Link>
        ))}
      </div>

      {/* Minimalist Comparison Table */}
      <div className="overflow-x-auto border-t border-border">
        <table className="w-full text-left border-collapse text-[14px]">
          <thead>
            <tr className="border-b border-border text-[13px] text-subtle">
              <th className="py-4 pr-4 font-normal">Dimension</th>
              <th className="py-4 px-4 font-normal">PaaS</th>
              <th className="py-4 px-4 font-normal">Raw AWS (CDK / Terraform)</th>
              <th className="py-4 pl-4 font-medium text-foreground">Syncploy</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {COMPARISONS.map((row) => (
              <tr key={row.dimension} className="hover:bg-surface/30 transition-colors">
                <td className="py-4 pr-4 font-medium text-foreground whitespace-nowrap">
                  {row.dimension}
                </td>
                <td className="py-4 px-4 text-muted">{row.paas}</td>
                <td className="py-4 px-4 text-muted">{row.rawAws}</td>
                <td className="py-4 pl-4 text-foreground font-medium">
                  {row.syncploy}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

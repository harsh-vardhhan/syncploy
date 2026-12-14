"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ChevronRight } from "lucide-react";

type HeroMode = "safe" | "loop";

const ECOSYSTEM_ITEMS = [
  "Claude Code",
  "Cursor",
  "Antigravity",
  "AWS Lambda",
  "DynamoDB",
  "SQS + DLQ",
  "CloudFormation",
  "llms.txt",
];

function ConstructTopologySvg({ mode }: { mode: HeroMode }) {
  const isLoop = mode === "loop";

  return (
    <svg
      viewBox="0 0 420 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      role="img"
      aria-label={
        isLoop
          ? "Compiler graph showing blocked recursive stream loop"
          : "Verified acyclic AWS construct topology graph"
      }
    >
      {/* Acyclic edges */}
      <line
        x1="88"
        y1="66"
        x2="206"
        y2="66"
        stroke={isLoop ? "#D4D4D1" : "#0387E7"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <line
        x1="214"
        y1="66"
        x2="332"
        y2="66"
        stroke={isLoop ? "#D4D4D1" : "#0E9972"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Downward edge from api to budget */}
      <line
        x1="88"
        y1="66"
        x2="88"
        y2="152"
        stroke="#FFCE52"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Budget guard line across */}
      <line
        x1="88"
        y1="152"
        x2="210"
        y2="152"
        stroke="#D4D4D1"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
      <line
        x1="210"
        y1="152"
        x2="332"
        y2="66"
        stroke="#D4D4D1"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />

      {/* Stream worker node & cyclic edge when simulating agent mistake */}
      <line
        x1="332"
        y1="66"
        x2="332"
        y2="152"
        stroke={isLoop ? "#EF402C" : "#0387E7"}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {isLoop && (
        <path
          d="M 322 152 C 276 190, 276 105, 322 72"
          stroke="#EF402C"
          strokeWidth="2"
          strokeDasharray="4 3"
          fill="none"
        />
      )}

      {/* Nodes */}
      {[
        { x: 88, y: 66, label: "api()", sub: isLoop ? "uncapped!" : "cap: 5", alert: isLoop },
        { x: 210, y: 66, label: "queue()", sub: "180s + DLQ", alert: false },
        { x: 332, y: 66, label: "table()", sub: "DynamoDB", alert: isLoop },
        { x: 88, y: 152, label: "budget()", sub: "$25 / mo", alert: false },
        {
          x: 332,
          y: 152,
          label: isLoop ? "onStream()" : "bucket()",
          sub: isLoop ? "mutates table()" : "7d abort",
          alert: isLoop,
        },
      ].map((node) => (
        <g key={node.label}>
          {node.alert && (
            <circle cx={node.x} cy={node.y} r="13" fill="#EF402C" fillOpacity="0.12" />
          )}
          <circle
            cx={node.x}
            cy={node.y}
            r="7"
            className={
              node.alert
                ? "fill-[#EF402C] stroke-white dark:stroke-[#0B0C0E]"
                : "fill-[#D4D4D1] stroke-white dark:fill-[#3A3C44] dark:stroke-[#0B0C0E]"
            }
            strokeWidth="2.2"
          />
          <text
            x={node.x}
            y={node.y < 100 ? node.y - 24 : node.y + 24}
            textAnchor="middle"
            className={`font-mono text-[11px] font-medium ${
              node.alert ? "fill-[#EF402C]" : "fill-foreground"
            }`}
          >
            {node.label}
          </text>
          <text
            x={node.x}
            y={node.y < 100 ? node.y - 12 : node.y + 36}
            textAnchor="middle"
            className="font-mono text-[9.5px] fill-subtle"
          >
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function Hero() {
  const [mode, setMode] = useState<HeroMode>("safe");
  const [copied, setCopied] = useState(false);
  const installCmd = "bun add @syncploy/sdk";

  const handleCopy = () => {
    navigator.clipboard.writeText(installCmd);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="pt-12 sm:pt-20 pb-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Hero Header */}
        <div className="max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-[12px] font-mono text-subtle mb-4">
            <span>TypeScript AWS Serverless Compiler</span>
            <span>&middot;</span>
            <span>70 Static Safety Rules</span>
          </div>

          <h1 className="font-serif font-normal text-[36px] sm:text-[48px] leading-[1.12] tracking-[-0.02em] text-foreground">
            Build on AWS with AI,
            <br />
            without the 3 AM bill.
          </h1>

          <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-muted max-w-xl mx-auto">
            Let Claude Code, Cursor, and Antigravity write AWS infrastructure in
            one TypeScript file. Syncploy checks the dependency graph in under a
            millisecond before anything deploys.
          </p>

          {/* Actions Row */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/docs"
              className="inline-flex items-center justify-center px-6 py-2.5 rounded-full bg-surface hover:bg-surface-hover text-foreground text-[14px] font-medium transition-colors"
            >
              Get started
            </Link>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-border text-[13px] font-mono text-muted hover:text-foreground hover:border-subtle/60 transition-colors"
              title="Copy install command"
            >
              <span className="text-subtle">$</span>
              <span>{installCmd}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-subtle" />
              )}
            </button>

            <Link
              href="/live"
              className="inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-foreground transition-colors group"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
              <span>Live EHR ($0.42/mo)</span>
              <ChevronRight className="h-3.5 w-3.5 text-subtle group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Original Syncploy Centerpiece: Interactive app.ts -> Verified Graph */}
        <div className="mt-12 sm:mt-14 max-w-4xl mx-auto rounded-[10px] border border-border bg-background overflow-hidden">
          {/* Top Bar */}
          <div className="px-4 sm:px-6 py-3 border-b border-border flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[12px] font-mono text-muted">
              <span className="text-foreground font-medium">app.ts</span>
              <span className="text-subtle">&rarr;</span>
              <span>CloudFormation AST</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMode("safe")}
                className={`px-3 py-1 rounded-full text-[12px] transition-colors ${
                  mode === "safe"
                    ? "bg-surface text-foreground font-medium"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Verified build
              </button>
              <button
                type="button"
                onClick={() => setMode("loop")}
                className={`px-3 py-1 rounded-full text-[12px] transition-colors ${
                  mode === "loop"
                    ? "bg-[#EF402C]/10 text-[#EF402C] font-medium"
                    : "text-muted hover:text-foreground"
                }`}
              >
                Simulate agent loop
              </button>
            </div>
          </div>

          {/* 2-Column Interactive Split */}
          <div className="grid grid-cols-1 md:grid-cols-12">
            {/* Left: Single-file TypeScript */}
            <div className="md:col-span-7 p-5 sm:p-6 border-b md:border-b-0 md:border-r border-border text-left font-mono text-[11.5px] sm:text-[12px] leading-[1.65] text-muted overflow-x-auto">
              <pre className="whitespace-pre">
                <code>
                  <span className="text-subtle">import</span>{" "}
                  {"{ api, Table, Queue, Budget }"}{"\n"}
                  {"  "}
                  <span className="text-subtle">from</span>{" "}
                  <span className="text-[#0E9972]">&quot;@syncploy/sdk&quot;</span>
                  {";\n\n"}
                  <span className="text-subtle">const</span> orders ={" "}
                  <span className="text-subtle">new</span>{" "}
                  <span className="text-foreground">Table</span>(
                  <span className="text-[#0E9972]">&quot;orders&quot;</span>);
                  {"\n"}
                  <span className="text-subtle">const</span> jobs ={" "}
                  <span className="text-subtle">new</span>{" "}
                  <span className="text-foreground">Queue</span>(
                  <span className="text-[#0E9972]">&quot;jobs&quot;</span>, {"{"}
                  {"\n"}
                  {"  "}visibilityTimeout: <span className="text-[#0155BF] dark:text-[#4CA8F5]">&quot;180s&quot;</span>
                  {"\n"}
                  {"}"});
                  {"\n"}
                  <span className="text-subtle">new</span>{" "}
                  <span className="text-foreground">Budget</span>(
                  <span className="text-[#0E9972]">&quot;cap&quot;</span>, {"{"} amount:{" "}
                  <span className="text-[#0155BF] dark:text-[#4CA8F5]">25</span> {"}"});
                  {"\n\n"}
                  {mode === "safe" ? (
                    <>
                      <span className="text-subtle">export const</span> checkout ={" "}
                      <span className="text-foreground">api</span>(
                      {"\n"}
                      {"  {"} concurrency: <span className="text-[#0155BF] dark:text-[#4CA8F5]">5</span> {"}"},{" "}
                      <span className="text-subtle">async</span> (req) =&gt; {"{"}
                      {"\n"}
                      {"    "}
                      <span className="text-subtle">await</span> jobs.send(req.body);
                      {"\n"}
                      {"    "}
                      <span className="text-subtle">return</span> {"{ ok: true };\n"}
                      {"  }"}
                      {"\n"}
                      {");"}
                    </>
                  ) : (
                    <>
                      <span className="text-subtle">export const</span> checkout ={" "}
                      <span className="text-foreground">api</span>(
                      {"\n"}
                      {"  {"} <span className="text-[#EF402C]">{"/* no cap */"}</span> {"}"}, ...
                      {"\n"}
                      {");\n"}
                      <span className="text-[#EF402C]">
                        orders.onStream(async (e) =&gt; {"{"}
                        {"\n"}
                        {"  "}await orders.put(e.record);
                        {"\n"}
                        {"}"});
                      </span>
                    </>
                  )}
                </code>
              </pre>
            </div>

            {/* Right: Verified Graph Visualization */}
            <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-between">
              <ConstructTopologySvg mode={mode} />

              <div className="mt-3 pt-3 border-t border-border flex items-center justify-between gap-2 font-mono text-[11px] whitespace-nowrap">
                {mode === "safe" ? (
                  <>
                    <span className="text-[#0E9972]">
                      &#10003; 0 cycles &middot; 70 rules passed
                    </span>
                    <span className="text-subtle">0.4ms AST</span>
                  </>
                ) : (
                  <>
                    <span className="text-[#EF402C]">
                      &#10006; ERR_RECURSIVE_LOOP
                    </span>
                    <span className="text-subtle">halted pre-deploy</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Edge-Faded Monochrome Strip */}
      <div className="mt-14 sm:mt-16 border-y border-border/60 py-4 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <div className="flex w-max animate-marquee">
          {[...ECOSYSTEM_ITEMS, ...ECOSYSTEM_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="mx-8 sm:mx-12 text-[13px] font-medium tracking-[0.02em] text-subtle whitespace-nowrap select-none"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

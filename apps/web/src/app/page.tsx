import React from "react";
import { Hero } from "@/components/Hero";
import { CaseStudyShowcase } from "@/components/CaseStudyShowcase";
import { AgentWorkflow } from "@/components/AgentWorkflow";
import { Features } from "@/components/Features";
import { SecurityTrust } from "@/components/SecurityTrust";
import { BenchmarkComparison } from "@/components/BenchmarkComparison";
import { HomeFAQ } from "@/components/HomeFAQ";

export default function Home() {
  return (
    <div>
      <Hero />
      <CaseStudyShowcase />
      <AgentWorkflow />
      <Features />
      <SecurityTrust />
      <BenchmarkComparison />
      <HomeFAQ />
    </div>
  );
}

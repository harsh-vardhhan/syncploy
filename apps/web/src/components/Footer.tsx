import React from "react";
import Link from "next/link";
import { FooterLattice } from "./LatticeArtwork";

export function Footer() {
  return (
    <footer className="bg-background text-foreground transition-colors">
      {/* Full-width Monochrome Lattice Band */}
      <div className="pt-8 pb-4">
        <FooterLattice />
        <p className="mt-4 px-4 text-center text-[13px] text-muted">
          Deterministic AWS infrastructure graph verified at compile time.
        </p>
      </div>

      {/* Clean 5-Column Directory */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-8 text-sm">
          <div>
            <h4 className="text-[13px] font-normal text-subtle mb-3">
              Constructs
            </h4>
            <ul className="space-y-2 text-[14px]">
              <li>
                <Link
                  href="/docs/construct-api"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  API &amp; Ingress
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/construct-table"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  DynamoDB Table
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/construct-bucket"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  S3 Bucket
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/construct-queue"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  SQS &amp; DLQ
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/construct-auth"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Cognito Auth
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-normal text-subtle mb-3">
              Compiler
            </h4>
            <ul className="space-y-2 text-[14px]">
              <li>
                <Link
                  href="/docs/safety-rails"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Safety Rails
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/least-privilege-iam"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Least-Privilege IAM
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/brownfield-adoption"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Existing Stacks
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/cli-reference"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  CLI Reference
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[13px] font-normal text-subtle mb-3">
              Documentation
            </h4>
            <ul className="space-y-2 text-[14px]">
              <li>
                <Link
                  href="/docs/introduction"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Overview
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/quickstart"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Quickstart
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/testing"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Testing
                </Link>
              </li>
              <li>
                <Link
                  href="/docs/ehr-backend-case-study"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  EHR Case Study
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-[13px] font-normal text-subtle mb-3">
                Agents
              </h4>
              <ul className="space-y-2 text-[14px]">
                <li>
                  <a
                    href="/llms.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-muted transition-colors"
                  >
                    llms.txt
                  </a>
                </li>
                <li>
                  <a
                    href="/llms-full.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-foreground hover:text-muted transition-colors"
                  >
                    llms-full.txt
                  </a>
                </li>
                <li>
                  <Link
                    href="/live"
                    className="text-foreground hover:text-muted transition-colors"
                  >
                    Live Showroom
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[13px] font-normal text-subtle mb-3">
                Security
              </h4>
              <ul className="space-y-2 text-[14px]">
                <li>
                  <Link
                    href="/docs/security"
                    className="text-foreground hover:text-muted transition-colors"
                  >
                    Supply Chain
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div>
            <h4 className="text-[13px] font-normal text-subtle mb-3">
              Connect
            </h4>
            <ul className="space-y-2 text-[14px]">
              <li>
                <a
                  href="https://github.com/harsh-vardhhan/syncploy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  GitHub
                </a>
              </li>
              <li>
                <a
                  href="https://www.npmjs.com/package/@syncploy/sdk"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  npm (@syncploy/sdk)
                </a>
              </li>
              <li>
                <a
                  href="https://ehr-backend-frontend.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-foreground hover:text-muted transition-colors"
                >
                  Live EHR App
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-muted">
          <p>Syncploy &copy; {new Date().getFullYear()} &middot; MIT Open Source</p>
          <p className="text-[12px] text-subtle">
            * Terraform is a registered trademark of HashiCorp, Inc. Syncploy is an independent open-source project.
          </p>
        </div>
      </div>
    </footer>
  );
}

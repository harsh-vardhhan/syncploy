"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: "/docs", label: "Docs", active: pathname === "/docs" },
    {
      href: "/docs/safety-rails",
      label: "Safety Rails",
      active: pathname === "/docs/safety-rails",
    },
    {
      href: "/live",
      label: "Live ($0.42/mo)",
      active: pathname === "/live",
      live: true,
    },
    {
      href: "/docs/ehr-backend-case-study",
      label: "Case Study",
      active: pathname === "/docs/ehr-backend-case-study",
    },
    {
      href: "/docs/construct-auth",
      label: "Constructs",
      active: pathname.includes("construct"),
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-background/90 backdrop-blur-md border-b border-border/70 transition-colors duration-200">
      <div className="max-w-6xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Tracked Editorial Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 text-foreground hover:opacity-80 transition-opacity"
        >
          <span className="text-[13px] font-medium tracking-[0.16em] uppercase">
            Syncploy
          </span>
          <span className="hidden sm:inline-block text-[11px] font-mono text-subtle">
            v0.1.7
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-[14px]">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                item.active
                  ? "text-foreground font-medium"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {item.live && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
              )}
              <span>{item.label}</span>
            </Link>
          ))}

          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-foreground transition-colors font-mono text-[13px] whitespace-nowrap"
          >
            llms.txt
          </a>

          <a
            href="https://github.com/harsh-vardhhan/syncploy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-foreground transition-colors whitespace-nowrap"
          >
            GitHub
          </a>

          <ThemeToggle />
        </nav>

        {/* Mobile & Split-Pane Controls */}
        <div className="flex lg:hidden items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-full text-muted hover:text-foreground hover:bg-surface transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Split-Pane Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border bg-background px-4 sm:px-6 py-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                item.active
                  ? "bg-surface text-foreground font-medium"
                  : "text-muted hover:text-foreground hover:bg-surface/60"
              }`}
            >
              {item.live && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
              )}
              <span>{item.label}</span>
            </Link>
          ))}
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-mono text-muted hover:text-foreground hover:bg-surface/60"
          >
            llms.txt
          </a>
          <a
            href="https://github.com/harsh-vardhhan/syncploy"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm text-muted hover:text-foreground hover:bg-surface/60"
          >
            GitHub
          </a>
          <div className="pt-2">
            <Link
              href="/docs"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center px-4 py-2.5 rounded-full bg-surface hover:bg-surface-hover text-foreground text-sm font-medium transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

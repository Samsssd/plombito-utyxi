"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Zap, FileText, Plus, LogOut, Menu, X } from "lucide-react";
import { useAuthStore } from "@/lib/stores/useAuthStore";

export function Header() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const signOut = useAuthStore((s) => s.signOut);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Accueil" },
    { href: "/devis/new", label: "Nouveau devis" },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      style={{
        background: "var(--surface-card)",
        borderBottom: "1px solid var(--border-strong)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(12px)",
      }}
    >
      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "0 var(--space-lg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: "68px",
        }}
      >
        {/* Logo */}
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-sm)",
          }}
        >
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "var(--radius-sm)",
              background: "linear-gradient(135deg, var(--color-copper), var(--color-copper-deep))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 16px rgba(200,117,51,0.3)",
            }}
          >
            <Zap size={20} color="var(--color-ink)" strokeWidth={2.5} />
          </div>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.35rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "var(--text-primary)",
            }}
          >
            Plombito
          </span>
        </Link>

        {/* Desktop nav */}
        <nav style={{ display: "flex", alignItems: "center", gap: "var(--space-md)" }}>
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "0.875rem",
                  fontWeight: active ? 600 : 400,
                  color: active ? "var(--text-accent)" : "var(--text-secondary)",
                  padding: "var(--space-sm) var(--space-md)",
                  borderRadius: "var(--radius-sm)",
                  position: "relative",
                  transition: "color 0.2s ease",
                }}
              >
                {item.label}
                {active && (
                  <motion.div
                    layoutId="nav-underline"
                    style={{
                      position: "absolute",
                      bottom: "-1px",
                      left: "var(--space-md)",
                      right: "var(--space-md)",
                      height: "2px",
                      background: "var(--color-copper-bright)",
                      borderRadius: "var(--radius-pill)",
                    }}
                  />
                )}
              </Link>
            );
          })}

          {/* Auth zone */}
          {!loading && user && (
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", marginLeft: "var(--space-sm)" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-xs)",
                  padding: "var(--space-xs) var(--space-md)",
                  borderRadius: "var(--radius-pill)",
                  background: "var(--surface-raised)",
                  border: "1px solid var(--border-subtle)",
                }}
              >
                <div className="volt-dot" />
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.75rem",
                    color: "var(--text-secondary)",
                    maxWidth: "140px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {user.email}
                </span>
              </div>
              <button
                onClick={() => signOut()}
                aria-label="Se déconnecter"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-xs)",
                  padding: "var(--space-sm) var(--space-md)",
                  borderRadius: "var(--radius-sm)",
                  background: "transparent",
                  border: "1px solid var(--border-strong)",
                  color: "var(--text-secondary)",
                  fontSize: "0.8125rem",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--color-danger)";
                  e.currentTarget.style.color = "var(--color-danger)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-strong)";
                  e.currentTarget.style.color = "var(--text-secondary)";
                }}
              >
                <LogOut size={15} />
                <span style={{ display: "none" }}>Déconnexion</span>
              </button>
            </div>
          )}

          {!loading && !user && (
            <Link
              href="/devis/new"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "var(--space-xs)",
                padding: "var(--space-sm) var(--space-lg)",
                borderRadius: "var(--radius-sm)",
                background: "linear-gradient(135deg, var(--color-copper), var(--color-copper-deep))",
                color: "var(--color-ink)",
                fontFamily: "var(--font-body)",
                fontSize: "0.8125rem",
                fontWeight: 600,
                boxShadow: "0 0 14px rgba(200,117,51,0.25)",
              }}
            >
              <Plus size={16} strokeWidth={2.5} />
              Nouveau devis
            </Link>
          )}
        </nav>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menu"
          style={{
            display: "none",
            background: "transparent",
            border: "none",
            color: "var(--text-primary)",
            padding: "var(--space-sm)",
          }}
          className="mobile-toggle"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{
              overflow: "hidden",
              background: "var(--surface-card)",
              borderBottom: "1px solid var(--border-strong)",
            }}
          >
            <div style={{ padding: "var(--space-md) var(--space-lg)", display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-sm)",
                      padding: "var(--space-sm) 0",
                      fontFamily: "var(--font-body)",
                      fontSize: "0.9375rem",
                      color: active ? "var(--text-accent)" : "var(--text-secondary)",
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {item.href === "/devis/new" ? <FileText size={16} /> : <Zap size={16} />}
                    {item.label}
                  </Link>
                );
              })}
              {user && (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-sm)",
                    padding: "var(--space-sm) 0",
                    background: "transparent",
                    border: "none",
                    color: "var(--color-danger)",
                    fontSize: "0.9375rem",
                    textAlign: "left",
                  }}
                >
                  <LogOut size={16} />
                  Déconnexion
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .mobile-toggle { display: flex !important; }
          nav { display: none !important; }
        }
      `}</style>
    </header>
  );
}

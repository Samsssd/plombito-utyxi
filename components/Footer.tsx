"use client";

import Link from "next/link";
import { Zap } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        borderTop: "1px solid var(--border-subtle)",
        background: "var(--surface-base)",
        marginTop: "var(--space-2xl)",
      }}
    >
      <div
        className="bp-grid"
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "var(--space-xl) var(--space-lg)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: "var(--space-lg)",
          }}
        >
          {/* Brand */}
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "var(--radius-xs)",
                  background: "linear-gradient(135deg, var(--color-copper), var(--color-copper-deep))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Zap size={15} color="var(--color-ink)" strokeWidth={2.5} />
              </div>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1rem",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: "var(--text-primary)",
                }}
              >
                Plombito
              </span>
            </div>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.8125rem",
                color: "var(--text-tertiary)",
                maxWidth: "280px",
                lineHeight: 1.5,
              }}
            >
              Devis chantier pour électriciens. Sélection de prestations, calcul HT/TVA, récapitulatif A4 imprimable.
            </p>
          </div>

          {/* Nav mirror */}
          <nav style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6875rem",
                textTransform: "uppercase",
                letterSpacing: "0.12em",
                color: "var(--text-tertiary)",
                marginBottom: "var(--space-xs)",
              }}
            >
              Navigation
            </span>
            <Link
              href="/"
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-accent)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              Accueil
            </Link>
            <Link
              href="/devis/new"
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.8125rem",
                color: "var(--text-secondary)",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "var(--text-accent)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              Nouveau devis
            </Link>
          </nav>
        </div>

        <div
          style={{
            marginTop: "var(--space-xl)",
            paddingTop: "var(--space-md)",
            borderTop: "1px solid var(--border-subtle)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "var(--space-sm)",
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              color: "var(--text-tertiary)",
            }}
          >
            © {year} Plombito — Tous droits réservés
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)" }}>
            <div className="volt-dot" />
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.6875rem",
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--text-tertiary)",
              }}
            >
              Système opérationnel
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

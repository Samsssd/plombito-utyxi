"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Plus,
  FileText,
  ArrowRight,
  Calendar,
  User,
  MapPin,
  Loader2,
  AlertCircle,
  Zap,
  TrendingUp,
  Receipt,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores/useAuthStore";
import { useInvoicesStore } from "@/lib/stores/useInvoicesStore";

function formatEuro(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(value);
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function HomePage() {
  const user = useAuthStore((s) => s.user);
  const authLoading = useAuthStore((s) => s.loading);
  const { invoices, loading, error, fetchInvoices } = useInvoicesStore();

  useEffect(() => {
    if (user?.id) {
      fetchInvoices(user.id);
    }
  }, [user?.id, fetchInvoices]);

  const stats = useMemo(() => {
    if (!invoices || invoices.length === 0) {
      return { count: 0, totalHT: 0, totalTTC: 0 };
    }
    return invoices.reduce(
      (acc, inv) => {
        acc.count += 1;
        acc.totalHT += inv.total_ht ?? 0;
        acc.totalTTC += inv.total_ttc ?? 0;
        return acc;
      },
      { count: 0, totalHT: 0, totalTTC: 0 }
    );
  }, [invoices]);

  if (authLoading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          flexDirection: "column",
          gap: "var(--space-md)",
        }}
      >
        <Loader2 size={32} color="var(--color-copper-bright)" className="animate-spin" />
        <p style={{ fontFamily: "var(--font-mono)", fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>
          Initialisation du système…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div
        className="bp-grid"
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          padding: "var(--space-2xl) var(--space-lg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "var(--space-xl)",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-lg)" }}
        >
          <div
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "var(--radius-lg)",
              background: "linear-gradient(135deg, var(--color-copper), var(--color-copper-deep))",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 32px rgba(200,117,51,0.35)",
            }}
          >
            <Zap size={36} color="var(--color-ink)" strokeWidth={2.5} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)", maxWidth: "640px" }}>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.18em",
                color: "var(--text-accent)",
              }}
            >
              Devis chantier · Électriciens
            </span>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(2rem, 5vw, 3.25rem)",
                fontWeight: 700,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              Générez vos devis chantier en quelques secondes
            </h1>
            <p
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "1.0625rem",
                lineHeight: 1.6,
                color: "var(--text-secondary)",
                margin: 0,
              }}
            >
              Sélectionnez vos prestations, saisissez les quantités, et obtenez un récapitulatif A4 imprimable avec calcul automatique HT, TVA et TTC.
            </p>
          </div>

          <Link
            href="/devis/new"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-sm)",
              fontFamily: "var(--font-body)",
              fontSize: "0.9375rem",
              fontWeight: 600,
              color: "var(--color-ink)",
              background: "linear-gradient(135deg, var(--color-copper-bright), var(--color-copper))",
              padding: "var(--space-md) var(--space-lg)",
              borderRadius: "var(--radius-md)",
              boxShadow: "var(--shadow-copper)",
              transition: "transform 0.2s ease, box-shadow 0.2s ease",
              textDecoration: "none",
            }}
          >
            <Plus size={18} strokeWidth={2.5} />
            Nouveau devis
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>
        </motion.div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "var(--space-lg)",
            marginTop: "var(--space-md)",
          }}
        >
          {[
            { icon: Receipt, label: "Calcul HT / TVA / TTC automatique" },
            { icon: FileText, label: "Récapitulatif A4 imprimable" },
            { icon: TrendingUp, label: "Historique de vos devis" },
          ].map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-sm)",
                  fontFamily: "var(--font-body)",
                  fontSize: "0.8125rem",
                  color: "var(--text-secondary)",
                }}
              >
                <Icon size={16} color="var(--color-copper-bright)" strokeWidth={2} />
                {feature.label}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "var(--space-xl) var(--space-lg) var(--space-2xl)",
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-xl)",
      }}
    >
      {/* Header row */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: "var(--space-md)",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)" }}>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.18em",
              color: "var(--text-accent)",
            }}
          >
            Tableau de bord
          </span>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "var(--text-primary)",
              margin: 0,
            }}
          >
            Bonjour, {user.full_name ?? user.email}
          </h1>
        </div>

        <Link
          href="/devis/new"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-sm)",
            fontFamily: "var(--font-body)",
            fontSize: "0.9375rem",
            fontWeight: 600,
            color: "var(--color-ink)",
            background: "linear-gradient(135deg, var(--color-copper-bright), var(--color-copper))",
            padding: "var(--space-sm) var(--space-lg)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-copper)",
            transition: "transform 0.2s ease",
            textDecoration: "none",
          }}
        >
          <Plus size={18} strokeWidth={2.5} />
          Nouveau devis
        </Link>
      </div>

      {/* Stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "var(--space-md)",
        }}
      >
        {[
          { label: "Devis créés", value: stats.count.toString(), icon: FileText },
          { label: "Total HT", value: formatEuro(stats.totalHT), icon: Receipt },
          { label: "Total TTC", value: formatEuro(stats.totalTTC), icon: TrendingUp },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-lg)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-sm)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.6875rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.12em",
                    color: "var(--text-tertiary)",
                  }}
                >
                  {stat.label}
                </span>
                <Icon size={16} color="var(--color-copper-bright)" strokeWidth={2} />
              </div>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.75rem",
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                  color: "var(--text-primary)",
                }}
              >
                {stat.value}
              </span>
            </div>
          );
        })}
      </div>

      {/* Recent invoices */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-md)" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.25rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              margin: 0,
            }}
          >
            Devis récents
          </h2>
        </div>

        {loading && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "var(--space-2xl) var(--space-lg)",
              gap: "var(--space-sm)",
            }}
          >
            <Loader2 size={20} color="var(--color-copper-bright)" className="animate-spin" />
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.8125rem",
                color: "var(--text-tertiary)",
              }}
            >
              Chargement des devis…
            </span>
          </div>
        )}

        {error && !loading && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "var(--space-sm)",
              padding: "var(--space-lg)",
              background: "var(--surface-card)",
              border: "1px solid rgba(226,85,85,0.3)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <AlertCircle size={20} color="var(--color-danger)" strokeWidth={2} />
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)" }}>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                }}
              >
                Erreur lors du chargement
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.75rem",
                  color: "var(--text-tertiary)",
                }}
              >
                {error}
              </span>
            </div>
          </div>
        )}

        {!loading && !error && invoices.length === 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "var(--space-2xl) var(--space-lg)",
              gap: "var(--space-md)",
              background: "var(--surface-card)",
              border: "1px dashed var(--border-strong)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            <div
              style={{
                width: "56px",
                height: "56px",
                borderRadius: "var(--radius-lg)",
                background: "var(--surface-raised)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FileText size={28} color="var(--text-tertiary)" strokeWidth={1.5} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-xs)" }}>
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.125rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                }}
              >
                Aucun devis pour le moment
              </span>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "0.875rem",
                  color: "var(--text-tertiary)",
                  textAlign: "center",
                  maxWidth: "360px",
                }}
              >
                Créez votre premier devis chantier en sélectionnant vos prestations.
              </span>
            </div>
            <Link
              href="/devis/new"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "var(--space-sm)",
                fontFamily: "var(--font-body)",
                fontSize: "0.875rem",
                fontWeight: 600,
                color: "var(--color-ink)",
                background: "linear-gradient(135deg, var(--color-copper-bright), var(--color-copper))",
                padding: "var(--space-sm) var(--space-lg)",
                borderRadius: "var(--radius-md)",
                textDecoration: "none",
              }}
            >
              <Plus size={16} strokeWidth={2.5} />
              Créer un devis
            </Link>
          </div>
        )}

        {!loading && !error && invoices.length > 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "var(--space-sm)",
            }}
          >
            {invoices.map((inv, i) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05, ease: "easeOut" }}
              >
                <Link
                  href={`/devis/${inv.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "var(--space-md)",
                    padding: "var(--space-md) var(--space-lg)",
                    background: "var(--surface-card)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    textDecoration: "none",
                    transition: "border-color 0.2s ease, transform 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-md)",
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--surface-raised)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <FileText size={18} color="var(--color-copper-bright)" strokeWidth={2} />
                    </div>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "var(--space-xs)",
                        minWidth: 0,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-body)",
                          fontSize: "0.9375rem",
                          fontWeight: 600,
                          color: "var(--text-primary)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {inv.client_name}
                      </span>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "var(--space-md)",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.75rem",
                          color: "var(--text-tertiary)",
                        }}
                      >
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "var(--space-xs)",
                          }}
                        >
                          <Calendar size={12} strokeWidth={2} />
                          {formatDate(inv.created_at)}
                        </span>
                        {inv.client_address && (
                          <span
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "var(--space-xs)",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            <MapPin size={12} strokeWidth={2} />
                            {inv.client_address}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "var(--space-md)",
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-end",
                        gap: "var(--space-xs)",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-display)",
                          fontSize: "1.0625rem",
                          fontWeight: 700,
                          color: "var(--text-accent)",
                        }}
                      >
                        {formatEuro(inv.total_ttc ?? 0)}
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.6875rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.1em",
                          color: "var(--text-tertiary)",
                        }}
                      >
                        TTC
                      </span>
                    </div>
                    <ArrowRight size={18} color="var(--text-tertiary)" strokeWidth={2} />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
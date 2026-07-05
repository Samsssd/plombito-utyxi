"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Loader2,
  AlertCircle,
  ArrowLeft,
  Printer,
  FileText,
  Zap,
  Calendar,
  MapPin,
  User,
} from "lucide-react";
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
      month: "long",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function InvoicePage() {
  const pathname = usePathname();
  const id = useMemo(() => {
    const segments = pathname.split("/").filter(Boolean);
    return segments[segments.length - 1] ?? "";
  }, [pathname]);

  const currentInvoice = useInvoicesStore((s) => s.currentInvoice);
  const loading = useInvoicesStore((s) => s.loading);
  const error = useInvoicesStore((s) => s.error);
  const fetchInvoice = useInvoicesStore((s) => s.fetchInvoice);
  const clearCurrentInvoice = useInvoicesStore((s) => s.clearCurrentInvoice);
  const clearError = useInvoicesStore((s) => s.clearError);

  const [hasRequested, setHasRequested] = useState(false);

  useEffect(() => {
    if (typeof document !== "undefined") {
      const style = document.createElement("style");
      style.setAttribute("data-plombito-print", "");
      style.textContent = `@page { size: A4; margin: 0; }`;
      document.head.appendChild(style);
      return () => {
        style.remove();
      };
    }
  }, []);

  useEffect(() => {
    clearError();
    clearCurrentInvoice();
    if (id) {
      setHasRequested(false);
      fetchInvoice(id)
        .catch(() => setHasRequested(true))
        .finally(() => setHasRequested(true));
    } else {
      setHasRequested(true);
    }
  }, [id, fetchInvoice, clearCurrentInvoice, clearError]);

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleRetry = () => {
    clearError();
    if (id) {
      setHasRequested(false);
      fetchInvoice(id)
        .catch(() => setHasRequested(true))
        .finally(() => setHasRequested(true));
    }
  };

  if (!hasRequested || loading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center"
        style={{ background: "var(--surface-base)" }}
      >
        <div className="flex flex-col items-center gap-4">
          <Loader2
            size={32}
            className="animate-spin"
            style={{ color: "var(--color-copper-bright)" }}
          />
          <p
            className="font-mono text-sm"
            style={{ color: "var(--text-tertiary)" }}
          >
            Chargement du devis…
          </p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-4"
        style={{ background: "var(--surface-base)" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex max-w-md flex-col items-center gap-5 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center shadow-[var(--shadow-card)]"
        >
          <AlertCircle size={40} style={{ color: "var(--color-danger)" }} />
          <div>
            <h1
              className="text-lg font-semibold"
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
            >
              Impossible de charger le devis
            </h1>
            <p
              className="mt-2 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {error}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={handleRetry}
              className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-copper)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-copper-bright)]"
            >
              Réessayer
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-copper)] hover:text-[var(--text-accent)]"
            >
              <ArrowLeft size={16} />
              Retour à l&apos;accueil
            </Link>
          </div>
        </motion.div>
      </main>
    );
  }

  if (!currentInvoice) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-4"
        style={{ background: "var(--surface-base)" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex max-w-md flex-col items-center gap-5 rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-card)] p-8 text-center shadow-[var(--shadow-card)]"
        >
          <FileText size={40} style={{ color: "var(--color-muted)" }} />
          <div>
            <h1
              className="text-lg font-semibold"
              style={{
                fontFamily: "var(--font-display)",
                color: "var(--text-primary)",
              }}
            >
              Devis introuvable
            </h1>
            <p
              className="mt-2 text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              Ce devis n&apos;existe pas ou a été supprimé. Vérifiez
              l&apos;identifiant ou revenez à l&apos;accueil.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-copper)] hover:text-[var(--text-accent)]"
          >
            <ArrowLeft size={16} />
            Retour à l&apos;accueil
          </Link>
        </motion.div>
      </main>
    );
  }

  const items = currentInvoice.items ?? [];

  return (
    <main className="min-h-screen" style={{ background: "var(--surface-base)" }}>
      <div className="mx-auto max-w-5xl overflow-x-auto px-4 py-8 md:py-12 print:max-w-none print:overflow-visible print:px-0 print:py-0">
        <div className="mb-6 flex items-center justify-between print:hidden">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:border-[var(--border-copper)] hover:text-[var(--text-accent)]"
          >
            <ArrowLeft size={16} />
            Retour à l&apos;accueil
          </Link>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-copper)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-copper-bright)]"
          >
            <Printer size={16} />
            Imprimer
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-[210mm] min-h-[297mm] overflow-hidden rounded-[var(--radius-md)] bg-[var(--surface-paper)] text-[var(--text-on-paper)] shadow-[var(--shadow-card)] print:m-0 print:w-full print:min-h-[297mm] print:rounded-none print:shadow-none"
          style={{
            fontFamily: "var(--font-body)",
            WebkitPrintColorAdjust: "exact",
            printColorAdjust: "exact",
          }}
        >
          <div className="flex h-full min-h-[297mm] flex-col p-[12mm]">
            <div className="flex items-start justify-between border-b border-[var(--border-paper)] pb-6">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink)]"
                  style={{ color: "var(--color-copper-bright)" }}
                >
                  <Zap size={24} fill="currentColor" />
                </div>
                <div>
                  <h1
                    className="text-2xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Plombito
                  </h1>
                  <p
                    className="text-sm"
                    style={{ color: "var(--text-on-paper-dim)" }}
                  >
                    Devis électricien
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: "var(--color-copper-deep)" }}
                >
                  Devis
                </p>
                <p
                  className="mt-1 break-all font-mono text-sm"
                  style={{ color: "var(--text-on-paper-dim)" }}
                >
                  N° {currentInvoice.id}
                </p>
                <p
                  className="mt-1 flex items-center justify-end gap-1 text-sm"
                  style={{ color: "var(--text-on-paper-dim)" }}
                >
                  <Calendar size={14} />
                  {formatDate(currentInvoice.created_at)}
                </p>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2">
              <div>
                <p
                  className="mb-2 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--color-copper-deep)" }}
                >
                  Facturer à
                </p>
                <div className="flex items-start gap-2">
                  <User
                    size={18}
                    className="mt-0.5 shrink-0"
                    style={{ color: "var(--text-on-paper-dim)" }}
                  />
                  <p
                    className="text-lg font-semibold"
                    style={{ color: "var(--text-on-paper)" }}
                  >
                    {currentInvoice.client_name}
                  </p>
                </div>
                {currentInvoice.client_address ? (
                  <p
                    className="mt-2 flex items-start gap-2 text-sm"
                    style={{ color: "var(--text-on-paper-dim)" }}
                  >
                    <MapPin
                      size={16}
                      className="mt-0.5 shrink-0"
                      style={{ color: "var(--text-on-paper-dim)" }}
                    />
                    {currentInvoice.client_address}
                  </p>
                ) : null}
              </div>
              <div className="md:text-right">
                <p
                  className="mb-2 text-xs font-semibold uppercase tracking-wider"
                  style={{ color: "var(--text-on-paper-dim)" }}
                >
                  Émis par
                </p>
                <p
                  className="font-medium"
                  style={{ color: "var(--text-on-paper)" }}
                >
                  Plombito
                </p>
                <p
                  className="text-sm"
                  style={{ color: "var(--text-on-paper-dim)" }}
                >
                  Devis électricien généré via l&apos;application Plombito
                </p>
              </div>
            </div>

            <div className="mt-10 flex-1">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[var(--color-ink)] text-left">
                    <th
                      className="py-3 pr-4 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-on-paper-dim)" }}
                    >
                      Prestation
                    </th>
                    <th
                      className="w-24 py-3 pr-4 text-right text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-on-paper-dim)" }}
                    >
                      Qté
                    </th>
                    <th
                      className="w-32 py-3 pr-4 text-right text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-on-paper-dim)" }}
                    >
                      Prix unit. HT
                    </th>
                    <th
                      className="w-32 py-3 text-right text-xs font-semibold uppercase tracking-wider"
                      style={{ color: "var(--text-on-paper-dim)" }}
                    >
                      Total HT
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr className="border-b border-[var(--border-paper)]">
                      <td
                        colSpan={4}
                        className="py-8 text-center text-sm"
                        style={{ color: "var(--text-on-paper-dim)" }}
                      >
                        Aucune prestation enregistrée sur ce devis.
                      </td>
                    </tr>
                  ) : (
                    items.map((item, index: number) => (
                      <tr
                        key={item.id ?? `item-${index}`}
                        className="border-b border-[var(--border-paper)]"
                      >
                        <td className="py-4 pr-4 align-top">
                          {item.service_name}
                        </td>
                        <td className="py-4 pr-4 text-right align-top tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="py-4 pr-4 text-right align-top tabular-nums">
                          {formatEuro(item.unit_price)}
                        </td>
                        <td
                          className="py-4 text-right align-top tabular-nums font-medium"
                          style={{ color: "var(--text-on-paper)" }}
                        >
                          {formatEuro(item.total)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-8 flex justify-end border-t border-[var(--border-paper)] pt-6">
              <div className="w-full max-w-xs">
                <div
                  className="flex justify-between py-2 text-sm"
                  style={{ color: "var(--text-on-paper-dim)" }}
                >
                  <span>Total HT</span>
                  <span className="tabular-nums">
                    {formatEuro(currentInvoice.total_ht)}
                  </span>
                </div>
                <div
                  className="flex justify-between py-2 text-sm"
                  style={{ color: "var(--text-on-paper-dim)" }}
                >
                  <span>TVA</span>
                  <span className="tabular-nums">
                    {formatEuro(currentInvoice.tva)}
                  </span>
                </div>
                <div
                  className="flex justify-between border-t border-[var(--color-ink)] py-3 text-lg font-bold"
                  style={{ color: "var(--text-on-paper)" }}
                >
                  <span>Total TTC</span>
                  <span className="tabular-nums">
                    {formatEuro(currentInvoice.total_ttc)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-auto flex flex-col justify-between gap-4 border-t border-[var(--border-paper)] pt-6 text-xs md:flex-row md:items-end">
              <p style={{ color: "var(--text-on-paper-dim)" }}>
                Ce devis est valable 30 jours à compter de sa date
                d&apos;émission.
              </p>
              <div
                className="w-48 border-t border-[var(--color-ink)] pt-2 text-center"
                style={{ color: "var(--text-on-paper-dim)" }}
              >
                Signature
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}

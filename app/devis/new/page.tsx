"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Calculator,
  CheckCircle2,
  FileText,
  Loader2,
  Minus,
  Package,
  Plus,
  Save,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import { useAuthStore } from "@/lib/stores/useAuthStore";
import { useServicesStore } from "@/lib/stores/useServicesStore";
import { useInvoicesStore } from "@/lib/stores/useInvoicesStore";
import { InvoiceCreateSchema } from "@/lib/schemas/invoice";
import type { ServicesRow } from "@/lib/supabase/tables";

function formatEuro(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(value);
}

interface InvoiceItemDraft {
  service_name: string;
  unit_price: number;
  quantity: number;
}

export default function NewDevisPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const authLoading = useAuthStore((s) => s.loading);

  const services = useServicesStore((s) => s.services);
  const servicesLoading = useServicesStore((s) => s.loading);
  const servicesError = useServicesStore((s) => s.error);
  const fetchServices = useServicesStore((s) => s.fetchServices);
  const clearServicesError = useServicesStore((s) => s.clearError);

  const creating = useInvoicesStore((s) => s.creating);
  const invoiceError = useInvoicesStore((s) => s.error);
  const createInvoice = useInvoicesStore((s) => s.createInvoice);
  const currentInvoice = useInvoicesStore((s) => s.currentInvoice);
  const clearInvoiceError = useInvoicesStore((s) => s.clearError);

  const [clientName, setClientName] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [items, setItems] = useState<InvoiceItemDraft[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [tvaRate, setTvaRate] = useState(0.2);
  const [formErrors, setFormErrors] = useState<string[] | null>(null);
  const [created, setCreated] = useState(false);

  useEffect(() => {
    if (services === null && !servicesLoading) {
      fetchServices().catch((e: unknown) => {
        console.error(e);
      });
    }
  }, [services, servicesLoading, fetchServices]);

  useEffect(() => {
    return () => {
      clearInvoiceError();
      clearServicesError();
    };
  }, [clearInvoiceError, clearServicesError]);

  const totals = useMemo(() => {
    const ht = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    const tva = ht * tvaRate;
    const ttc = ht + tva;
    return { ht, tva, ttc };
  }, [items, tvaRate]);

  const handleAddService = () => {
    if (selectedServiceId === "") return;
    const service = services?.find((s: ServicesRow) => s.id === selectedServiceId);
    if (!service) return;
    setItems((prev) => [
      ...prev,
      {
        service_name: service.name,
        unit_price: service.default_price,
        quantity: 1,
      },
    ]);
    setSelectedServiceId("");
    setFormErrors(null);
  };

  const updateQuantity = (index: number, delta: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const next = Math.max(0, item.quantity + delta);
        return { ...item, quantity: Number.isNaN(next) ? 0 : next };
      })
    );
  };

  const updateUnitPrice = (index: number, value: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const next = Math.max(0, Number.isNaN(value) ? 0 : value);
        return { ...item, unit_price: next };
      })
    );
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormErrors(null);
    if (!user?.id) return;

    const input = {
      client_name: clientName.trim(),
      client_address: clientAddress.trim(),
      items: items.map((item) => ({
        service_name: item.service_name,
        unit_price: item.unit_price,
        quantity: item.quantity,
      })),
    };

    const parsed = InvoiceCreateSchema.safeParse(input);
    if (!parsed.success) {
      setFormErrors(parsed.error.issues.map((issue) => issue.message));
      return;
    }

    const result = await createInvoice(parsed.data, user.id);
    if (result.error) {
      return;
    }

    setCreated(true);
    const createdId = currentInvoice?.id;
    if (createdId) {
      router.push(`/devis/${createdId}`);
    }
  };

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
          Vérification de la session…
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <section
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "var(--space-2xl) var(--space-lg)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: "var(--space-lg)",
        }}
      >
        <div
          style={{
            width: "80px",
            height: "80px",
            borderRadius: "var(--radius-lg)",
            background: "var(--surface-raised)",
            border: "1px solid var(--border-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Zap size={36} color="var(--color-copper-bright)" />
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "1.75rem", color: "var(--text-primary)" }}>
          Connectez-vous pour créer un devis
        </h1>
        <p style={{ color: "var(--text-secondary)", maxWidth: "440px" }}>
          L&apos;accès à la création de devis nécessite un compte Plombito.
        </p>
        <Link
          href="/"
          className="transition-all duration-200 hover:opacity-90"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-sm)",
            padding: "var(--space-sm) var(--space-md)",
            borderRadius: "var(--radius-md)",
            background: "var(--color-copper-bright)",
            color: "var(--color-ink)",
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={18} />
          Retour à l&apos;accueil
        </Link>
      </section>
    );
  }

  return (
    <main
      style={{
        maxWidth: "1280px",
        margin: "0 auto",
        padding: "var(--space-2xl) var(--space-lg)",
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        style={{ marginBottom: "var(--space-xl)" }}
      >
        <Link
          href="/"
          className="transition-colors duration-200 hover:text-[var(--text-primary)]"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-xs)",
            color: "var(--text-tertiary)",
            fontSize: "0.875rem",
            marginBottom: "var(--space-md)",
          }}
        >
          <ArrowLeft size={16} />
          Retour aux devis
        </Link>
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.75rem, 4vw, 2.5rem)",
            color: "var(--text-primary)",
            marginBottom: "var(--space-xs)",
          }}
        >
          Nouveau devis
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Sélectionnez vos prestations, ajustez les quantités et générez un récapitulatif instantané.
        </p>
      </motion.div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg)" }}>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-lg)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-sm)",
                  marginBottom: "var(--space-md)",
                  color: "var(--text-accent)",
                }}
              >
                <User size={20} />
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem", color: "var(--text-primary)" }}>
                  Informations client
                </h2>
              </div>
              <div style={{ display: "grid", gap: "var(--space-md)" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)" }}>
                  <label
                    htmlFor="clientName"
                    style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", fontWeight: 500 }}
                  >
                    Nom du client
                  </label>
                  <input
                    id="clientName"
                    type="text"
                    value={clientName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      setClientName(e.target.value);
                      setFormErrors(null);
                    }}
                    placeholder="Ex : Société Dupont Électricité"
                    required
                    className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-copper-bright)]"
                    style={{
                      width: "100%",
                      padding: "var(--space-sm) var(--space-md)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-strong)",
                      background: "var(--surface-raised)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-xs)" }}>
                  <label
                    htmlFor="clientAddress"
                    style={{ fontSize: "0.8125rem", color: "var(--text-secondary)", fontWeight: 500 }}
                  >
                    Adresse du chantier
                  </label>
                  <input
                    id="clientAddress"
                    type="text"
                    value={clientAddress}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      setClientAddress(e.target.value);
                      setFormErrors(null);
                    }}
                    placeholder="Ex : 12 rue des Volts, 75011 Paris"
                    required
                    className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-copper-bright)]"
                    style={{
                      width: "100%",
                      padding: "var(--space-sm) var(--space-md)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-strong)",
                      background: "var(--surface-raised)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                    }}
                  />
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-lg)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-sm)",
                  marginBottom: "var(--space-md)",
                  color: "var(--text-accent)",
                }}
              >
                <Package size={20} />
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem", color: "var(--text-primary)" }}>
                  Prestations
                </h2>
              </div>

              {servicesLoading ? (
                <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)", color: "var(--text-tertiary)" }}>
                  <Loader2 size={18} className="animate-spin" />
                  <span style={{ fontSize: "0.875rem" }}>Chargement du catalogue…</span>
                </div>
              ) : servicesError ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "var(--space-sm)",
                    padding: "var(--space-md)",
                    borderRadius: "var(--radius-md)",
                    background: "rgba(226, 85, 85, 0.08)",
                    border: "1px solid rgba(226, 85, 85, 0.25)",
                    color: "var(--color-danger)",
                  }}
                >
                  <AlertCircle size={18} />
                  <div>
                    <p style={{ fontSize: "0.875rem", fontWeight: 500 }}>Impossible de charger les prestations</p>
                    <p style={{ fontSize: "0.8125rem", opacity: 0.8 }}>{servicesError}</p>
                    <button
                      type="button"
                      onClick={() => fetchServices()}
                      className="transition-opacity duration-200 hover:opacity-80"
                      style={{
                        marginTop: "var(--space-sm)",
                        fontSize: "0.8125rem",
                        color: "var(--text-primary)",
                        textDecoration: "underline",
                      }}
                    >
                      Réessayer
                    </button>
                  </div>
                </div>
              ) : services === null || services.length === 0 ? (
                <div style={{ color: "var(--text-tertiary)", fontSize: "0.875rem" }}>
                  Aucune prestation disponible. Commencez par en créer une.
                </div>
              ) : (
                <div style={{ display: "flex", gap: "var(--space-sm)", flexWrap: "wrap" }}>
                  <select
                    value={selectedServiceId}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedServiceId(e.target.value)}
                    className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-copper-bright)]"
                    style={{
                      flex: 1,
                      minWidth: "220px",
                      padding: "var(--space-sm) var(--space-md)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-strong)",
                      background: "var(--surface-raised)",
                      color: "var(--text-primary)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    <option value="">Choisir une prestation…</option>
                    {services.map((service: ServicesRow) => (
                      <option key={service.id} value={service.id}>
                        {service.name} — {formatEuro(service.default_price)} / {service.unit}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddService}
                    disabled={selectedServiceId === ""}
                    className="transition-all duration-200 hover:brightness-110 disabled:hover:brightness-100"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "var(--space-xs)",
                      padding: "var(--space-sm) var(--space-md)",
                      borderRadius: "var(--radius-md)",
                      border: "none",
                      background: selectedServiceId === "" ? "var(--color-slate)" : "var(--color-copper-bright)",
                      color: selectedServiceId === "" ? "var(--text-tertiary)" : "var(--color-ink)",
                      fontWeight: 600,
                      cursor: selectedServiceId === "" ? "not-allowed" : "pointer",
                    }}
                  >
                    <Plus size={18} />
                    Ajouter
                  </button>
                </div>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-lg)",
                boxShadow: "var(--shadow-card)",
                minHeight: "240px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-sm)",
                  marginBottom: "var(--space-md)",
                  color: "var(--text-accent)",
                }}
              >
                <FileText size={20} />
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem", color: "var(--text-primary)" }}>
                  Détail des lignes
                </h2>
              </div>

              {items.length === 0 ? (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "var(--space-md)",
                    padding: "var(--space-xl) var(--space-md)",
                    borderRadius: "var(--radius-md)",
                    border: "1px dashed var(--border-strong)",
                    color: "var(--text-tertiary)",
                    textAlign: "center",
                  }}
                >
                  <Package size={40} strokeWidth={1.2} />
                  <p style={{ fontSize: "0.875rem" }}>
                    Aucune prestation ajoutée.
                    <br />
                    Sélectionnez une prestation ci-dessus pour commencer.
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-sm)" }}>
                  <AnimatePresence initial={false}>
                    {items.map((item, index) => (
                      <motion.div
                        key={`${item.service_name}-${index}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.25 }}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr auto auto auto",
                          gap: "var(--space-sm)",
                          alignItems: "center",
                          padding: "var(--space-md)",
                          borderRadius: "var(--radius-md)",
                          background: "var(--surface-raised)",
                          border: "1px solid var(--border-subtle)",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <p style={{ fontWeight: 600, color: "var(--text-primary)", fontSize: "0.9375rem" }}>
                            {item.service_name}
                          </p>
                          <p style={{ fontSize: "0.8125rem", color: "var(--text-tertiary)" }}>
                            {formatEuro(item.unit_price)} / unité
                          </p>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-xs)" }}>
                          <button
                            type="button"
                            onClick={() => updateQuantity(index, -1)}
                            className="transition-all duration-200 hover:border-[var(--border-copper)] hover:text-[var(--text-primary)]"
                            style={{
                              width: "32px",
                              height: "32px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "var(--radius-sm)",
                              border: "1px solid var(--border-strong)",
                              background: "var(--surface-card)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            <Minus size={14} />
                          </button>
                          <input
                            type="number"
                            min={0}
                            step="0.5"
                            value={item.quantity}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                              const value = parseFloat(e.target.value);
                              const delta = Number.isNaN(value) ? -item.quantity : value - item.quantity;
                              updateQuantity(index, delta);
                            }}
                            className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-copper-bright)]"
                            style={{
                              width: "64px",
                              textAlign: "center",
                              padding: "var(--space-xs)",
                              borderRadius: "var(--radius-sm)",
                              border: "1px solid var(--border-strong)",
                              background: "var(--surface-card)",
                              color: "var(--text-primary)",
                              fontFamily: "var(--font-mono)",
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => updateQuantity(index, 1)}
                            className="transition-all duration-200 hover:border-[var(--border-copper)] hover:text-[var(--text-primary)]"
                            style={{
                              width: "32px",
                              height: "32px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "var(--radius-sm)",
                              border: "1px solid var(--border-strong)",
                              background: "var(--surface-card)",
                              color: "var(--text-secondary)",
                            }}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={item.unit_price}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const value = parseFloat(e.target.value);
                            updateUnitPrice(index, Number.isNaN(value) ? 0 : value);
                          }}
                          className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-copper-bright)]"
                          style={{
                            width: "100px",
                            padding: "var(--space-xs) var(--space-sm)",
                            borderRadius: "var(--radius-sm)",
                            border: "1px solid var(--border-strong)",
                            background: "var(--surface-card)",
                            color: "var(--text-primary)",
                            fontFamily: "var(--font-mono)",
                          }}
                        />
                        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
                          <span
                            style={{
                              fontFamily: "var(--font-mono)",
                              color: "var(--text-primary)",
                              minWidth: "90px",
                              textAlign: "right",
                            }}
                          >
                            {formatEuro(item.unit_price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeItem(index)}
                            className="transition-all duration-200 hover:opacity-80"
                            style={{
                              width: "32px",
                              height: "32px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              borderRadius: "var(--radius-sm)",
                              border: "1px solid rgba(226, 85, 85, 0.25)",
                              background: "rgba(226, 85, 85, 0.08)",
                              color: "var(--color-danger)",
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="self-start lg:sticky lg:top-6"
          >
            <div
              style={{
                background: "var(--surface-card)",
                border: "1px solid var(--border-copper)",
                borderRadius: "var(--radius-lg)",
                padding: "var(--space-lg)",
                boxShadow: "var(--shadow-copper)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-sm)",
                  marginBottom: "var(--space-md)",
                  color: "var(--text-accent)",
                }}
              >
                <Calculator size={20} />
                <h2 style={{ fontFamily: "var(--font-display)", fontSize: "1.125rem", color: "var(--text-primary)" }}>
                  Récapitulatif
                </h2>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "var(--space-sm)",
                  marginBottom: "var(--space-md)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    color: "var(--text-secondary)",
                    fontSize: "0.9375rem",
                  }}
                >
                  <span>Total HT</span>
                  <span style={{ fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>
                    {formatEuro(totals.ht)}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.9375rem" }}>TVA</span>
                  <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm)" }}>
                    <select
                      value={tvaRate}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setTvaRate(parseFloat(e.target.value))}
                      className="transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-copper-bright)]"
                      style={{
                        padding: "var(--space-xs) var(--space-sm)",
                        borderRadius: "var(--radius-sm)",
                        border: "1px solid var(--border-strong)",
                        background: "var(--surface-raised)",
                        color: "var(--text-primary)",
                        fontSize: "0.8125rem",
                      }}
                    >
                      <option value={0}>0 %</option>
                      <option value={0.055}>5,5 %</option>
                      <option value={0.1}>10 %</option>
                      <option value={0.2}>20 %</option>
                    </select>
                    <span
                      style={{
                        fontFamily: "var(--font-mono)",
                        color: "var(--text-primary)",
                        minWidth: "90px",
                        textAlign: "right",
                      }}
                    >
                      {formatEuro(totals.tva)}
                    </span>
                  </div>
                </div>
                <div
                  style={{
                    marginTop: "var(--space-sm)",
                    paddingTop: "var(--space-sm)",
                    borderTop: "1px solid var(--border-strong)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>Total TTC</span>
                  <span style={{ fontFamily: "var(--font-display)", fontSize: "1.5rem", color: "var(--text-volt)" }}>
                    {formatEuro(totals.ttc)}
                  </span>
                </div>
              </div>

              {(formErrors || invoiceError) && (
                <div
                  style={{
                    marginBottom: "var(--space-md)",
                    padding: "var(--space-md)",
                    borderRadius: "var(--radius-md)",
                    background: "rgba(226, 85, 85, 0.08)",
                    border: "1px solid rgba(226, 85, 85, 0.25)",
                    color: "var(--color-danger)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-sm)" }}>
                    <AlertCircle size={18} />
                    <div>
                      {formErrors ? (
                        <ul style={{ margin: 0, paddingLeft: "var(--space-md)", fontSize: "0.8125rem" }}>
                          {formErrors.map((err: string, i: number) => (
                            <li key={i}>{err}</li>
                          ))}
                        </ul>
                      ) : (
                        <p style={{ fontSize: "0.8125rem" }}>{invoiceError}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={creating || items.length === 0 || !clientName.trim() || !clientAddress.trim()}
                className="transition-all duration-200 hover:brightness-110 disabled:hover:brightness-100"
                style={{
                  width: "100%",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "var(--space-sm)",
                  padding: "var(--space-md)",
                  borderRadius: "var(--radius-md)",
                  border: "none",
                  background: creating ? "var(--color-slate)" : "var(--color-copper-bright)",
                  color: "var(--color-ink)",
                  fontWeight: 700,
                  fontSize: "1rem",
                  cursor: creating ? "not-allowed" : "pointer",
                  boxShadow: "var(--shadow-raised)",
                }}
              >
                {creating ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Création en cours…
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    Enregistrer le devis
                  </>
                )}
              </button>

              {created && !currentInvoice?.id && (
                <div
                  style={{
                    marginTop: "var(--space-md)",
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--space-sm)",
                    padding: "var(--space-md)",
                    borderRadius: "var(--radius-md)",
                    background: "rgba(61, 217, 196, 0.08)",
                    border: "1px solid rgba(61, 217, 196, 0.25)",
                    color: "var(--color-volt)",
                  }}
                >
                  <CheckCircle2 size={18} />
                  <p style={{ fontSize: "0.8125rem" }}>Devis créé.</p>
                  <Link
                    href="/"
                    className="transition-opacity duration-200 hover:opacity-80"
                    style={{ fontSize: "0.8125rem", textDecoration: "underline", color: "var(--text-primary)" }}
                  >
                    Voir la liste
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </form>
    </main>
  );
}

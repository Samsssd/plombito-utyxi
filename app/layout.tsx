import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Plombito — Devis chantier pour électriciens",
  description:
    "Application de devis pour électriciens sur chantier : sélection de prestations, calcul automatique HT/TVA et génération d'un récapitulatif A4 imprimable.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <Header />
        <main style={{ minHeight: "calc(100vh - 68px)" }}>{children}</main>
        <Footer />
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NAFIKAM — Vendez vos produits numériques",
  description: "La plateforme de commerce digital pensée pour l'Afrique francophone.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}

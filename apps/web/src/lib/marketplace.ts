export const productTypes = [
  { value: "ebook", label: "E-book" },
  { value: "digital_file", label: "Fichier numérique" },
  { value: "template", label: "Modèle / template" },
  { value: "audio", label: "Audio" },
  { value: "video", label: "Vidéo" },
  { value: "course", label: "Formation" },
  { value: "license", label: "Licence" },
  { value: "bundle", label: "Bundle" },
  { value: "coaching", label: "Coaching" },
  { value: "service", label: "Service" },
  { value: "community", label: "Communauté" },
  { value: "subscription", label: "Abonnement" },
] as const;

export function productTypeLabel(value: string) {
  return productTypes.find((type) => type.value === value)?.label ?? "Produit numérique";
}

export function currencyFractionDigits(currency = "XOF") {
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).resolvedOptions().maximumFractionDigits;
  } catch {
    return 0;
  }
}

export function formatMoney(value: number | string, currency = "XOF") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency }).format(amount);
  } catch {
    return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(amount)} ${currency}`;
  }
}

export function paymentStatusLabel(value: string) {
  const labels: Record<string, string> = {
    unpaid: "Non payée",
    pending: "En attente",
    paid: "Payée",
    failed: "Échouée",
    refunded: "Remboursée",
    partially_refunded: "Partiellement remboursée",
  };
  return labels[value] ?? value;
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

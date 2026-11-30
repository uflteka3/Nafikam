export const productTypes = [
  { value: "digital_file", label: "Fichier numérique" },
  { value: "course", label: "Formation" },
  { value: "license", label: "Licence" },
  { value: "bundle", label: "Bundle" },
  { value: "coaching", label: "Coaching" },
  { value: "service", label: "Service" },
] as const;

export function productTypeLabel(value: string) {
  return productTypes.find((type) => type.value === value)?.label ?? "Produit numérique";
}

export function formatMoney(value: number | string, currency = "XOF") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(amount)} ${currency}`;
  }
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

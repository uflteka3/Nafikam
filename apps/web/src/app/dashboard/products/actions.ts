"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { currencyFractionDigits, productTypes } from "@/lib/marketplace";

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function createProductAction(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const type = String(formData.get("type") || "digital_file");
  const shouldPublish = formData.get("publish") === "on";
  const rawPrice = String(formData.get("price") ?? "").trim();
  const errorRedirect = (message: string): never => redirect("/dashboard/products/new?error=" + encodeURIComponent(message));
  if (title.length < 2 || title.length > 120 || description.length > 10000 || !productTypes.some((item) => item.value === type) || !rawPrice) {
    errorRedirect("Vérifiez le titre, le type, la description et le prix du produit.");
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return errorRedirect("La connexion Supabase n’est pas configurée.");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: store, error: storeError } = await supabase.from("stores").select("id,default_currency").eq("owner_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle();
  if (storeError || !store) return errorRedirect("Aucune boutique n’est associée à ce compte. Reconnectez-vous pour la créer, puis réessayez.");
  const currency = store.default_currency || "XOF";
  const amount = Number(rawPrice);
  const fractionDigits = currencyFractionDigits(currency) ?? 0;
  const scale = 10 ** fractionDigits;
  const scaledAmount = Math.round(amount * scale);
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000_000 || !Number.isSafeInteger(scaledAmount) || Math.abs(amount * scale - scaledAmount) > 1e-7) {
    errorRedirect(`Saisissez un prix valide avec au plus ${fractionDigits} décimale${fractionDigits === 1 ? "" : "s"} pour ${currency}.`);
  }
  const slug = slugify(String(formData.get("slug") || title)) || `produit-${Date.now()}`;
  const status = shouldPublish ? "published" : "draft";
  const { error } = await supabase.from("products").insert({
    store_id: store.id,
    title,
    slug,
    short_description: description.slice(0, 240) || null,
    description,
    product_type: type,
    status,
    price: Number((scaledAmount / scale).toFixed(fractionDigits)),
    currency,
    is_free: amount === 0,
    is_marketplace_listed: shouldPublish,
    published_at: shouldPublish ? new Date().toISOString() : null,
  });
  if (error) {
    const message = error.code === "23505" ? "Ce slug existe déjà dans votre boutique." : "Le produit n’a pas pu être enregistré. Vérifiez les droits de votre boutique et réessayez.";
    errorRedirect(message);
  }
  redirect("/dashboard/products?created=1");
}

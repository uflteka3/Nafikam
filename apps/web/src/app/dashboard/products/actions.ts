"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { productTypes } from "@/lib/marketplace";

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function createProductAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const type = String(formData.get("type") || "digital_file");
  const status = formData.get("publish") === "on" ? "published" : "draft";
  const price = Number(formData.get("price"));
  if (name.length < 2 || name.length > 120 || !productTypes.some((item) => item.value === type) || !Number.isSafeInteger(price) || price < 0) {
    redirect("/dashboard/products/new?error=" + encodeURIComponent("Vérifiez le titre, le type et le prix du produit."));
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/dashboard/products/new?error=" + encodeURIComponent("La connexion Supabase n’est pas configurée."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: store } = await supabase.from("stores").select("id,currency").eq("owner_id", user.id).maybeSingle();
  if (!store) redirect("/dashboard/products/new?error=" + encodeURIComponent("Aucune boutique n’est associée à ce compte. Vérifiez la migration Supabase."));
  const slug = slugify(String(formData.get("slug") || name)) || `produit-${Date.now()}`;
  const { error } = await supabase.from("products").insert({
    store_id: store.id,
    name,
    slug,
    description,
    type,
    status,
    price_minor: price,
    currency: store.currency || "XOF",
  });
  if (error) {
    const message = error.code === "23505" ? "Ce slug existe déjà dans votre boutique." : "Le produit n’a pas pu être enregistré. Vérifiez la migration et réessayez.";
    redirect("/dashboard/products/new?error=" + encodeURIComponent(message));
  }
  redirect("/dashboard/products?created=1");
}

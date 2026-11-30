"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function slugify(value: string) {
  return value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function updateStoreAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const slug = slugify(String(formData.get("slug") || ""));
  const description = String(formData.get("description") || "").trim();
  const status = String(formData.get("status") || "draft");
  if (name.length < 2 || name.length > 100 || !slug || description.length > 500 || !["draft", "published", "paused"].includes(status)) {
    redirect("/dashboard/store?error=" + encodeURIComponent("Vérifiez le nom, l’adresse, la description et le statut."));
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/dashboard/store?error=" + encodeURIComponent("La connexion Supabase n’est pas configurée."));
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: store } = await supabase.from("stores").select("id").eq("owner_id", user.id).maybeSingle();
  if (!store) redirect("/dashboard/store?error=" + encodeURIComponent("Aucune boutique trouvée pour ce compte."));
  const { error } = await supabase.from("stores").update({ name, slug, description, status }).eq("id", store.id);
  if (error) {
    const message = error.code === "23505" ? "Cette adresse de boutique est déjà utilisée." : "Impossible d’enregistrer les paramètres de la boutique.";
    redirect("/dashboard/store?error=" + encodeURIComponent(message));
  }
  redirect("/dashboard/store?saved=1");
}

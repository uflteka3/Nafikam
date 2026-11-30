"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const authError = (message: string): never => redirect(`/login?error=${encodeURIComponent(message)}`);

export async function signInAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!email || !password) authError("Saisissez votre adresse e-mail et votre mot de passe.");
  const supabase = await createSupabaseServerClient();
  if (!supabase) return authError("Supabase n’est pas configuré. Ajoutez l’URL du projet et sa clé anon dans les variables d’environnement du site.");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) authError("Connexion impossible. Vérifiez vos identifiants puis réessayez.");
  redirect("/dashboard");
}

export async function signUpAction(formData: FormData) {
  const fullName = String(formData.get("full_name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (fullName.length < 2 || !email.includes("@") || password.length < 8) {
    redirect("/signup?error=" + encodeURIComponent("Renseignez un nom, un e-mail valide et un mot de passe d’au moins 8 caractères."));
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/signup?error=" + encodeURIComponent("Supabase n’est pas configuré. Ajoutez l’URL du projet et sa clé anon dans les variables d’environnement du site."));
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) redirect("/signup?error=" + encodeURIComponent("Création du compte impossible. Vérifiez l’adresse e-mail ou réessayez plus tard."));
  if (!data.session) redirect("/login?message=" + encodeURIComponent("Compte créé. Vérifiez votre boîte e-mail pour confirmer votre adresse avant de vous connecter."));
  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/login?message=" + encodeURIComponent("Vous êtes déconnecté."));
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return <main className="min-h-screen grid place-items-center bg-[#faf9ff] p-6"><section className="card max-w-xl p-8"><div className="eyebrow">Configuration requise</div><h1 className="text-2xl font-extrabold mt-3">Connectez Supabase pour ouvrir l’espace vendeur.</h1><p className="muted text-sm leading-6 mt-3">Ajoutez <code>SUPABASE_URL</code> et la clé publique anon <code>SUPABASE_ANON_KEY</code> aux variables d’environnement du site. Ne mettez jamais une clé secrète dans le navigateur.</p><Link className="btn btn-primary mt-6" href="/">Retour au site</Link></section></main>;
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return children;
}

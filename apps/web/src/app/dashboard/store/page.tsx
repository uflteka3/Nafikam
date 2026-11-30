import Link from "next/link";
import DashboardShell from "@/components/dashboard-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { updateStoreAction } from "@/app/dashboard/store/actions";

export default async function StoreSettings({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: store, error: storeError } = supabase && user
    ? await supabase.from("stores").select("id,name,slug,description,is_active,default_currency").eq("owner_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle()
    : { data: null, error: null };

  return <DashboardShell active="Ma boutique">
    <div className="max-w-3xl">
      <div className="eyebrow">Présence en ligne</div>
      <h1 className="text-3xl font-extrabold mt-2">Ma boutique</h1>
      <p className="muted text-sm mt-2">Configurez les informations de base de votre vitrine publique.</p>
      {params.error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      {params.saved && <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">Les paramètres ont été enregistrés.</p>}
      {storeError && <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Impossible de charger la boutique. Vérifiez votre session et les droits de votre boutique.</p>}
      {store ? <>
        <div className="card p-5 mt-6 flex flex-wrap items-center justify-between gap-3">
          <div><div className="text-xs muted">Lien de la boutique</div><Link className="text-violet font-bold text-sm" href={`/boutique/${store.slug}`}>/boutique/{store.slug}</Link><div className="text-xs muted mt-2">Devise : {store.default_currency}</div></div>
          <span className="pill">{store.is_active ? "Visible" : "Masquée"}</span>
        </div>
        <form action={updateStoreAction} className="card p-6 mt-5 space-y-5">
          <div><label htmlFor="name" className="text-xs font-bold block mb-2">Nom public</label><input id="name" name="name" required minLength={2} maxLength={100} defaultValue={store.name} className="field"/></div>
          <div><label htmlFor="slug" className="text-xs font-bold block mb-2">Adresse courte</label><input id="slug" name="slug" required defaultValue={store.slug} className="field"/><p className="text-xs muted mt-2">Caractères minuscules, chiffres et tirets.</p></div>
          <div><label htmlFor="description" className="text-xs font-bold block mb-2">Description</label><textarea id="description" name="description" rows={4} maxLength={500} defaultValue={store.description || ""} className="field resize-y"/></div>
          <label className="flex items-start gap-3 rounded-xl bg-[#f8f7ff] p-4 text-sm"><input id="is_active" name="is_active" type="checkbox" defaultChecked={store.is_active} className="mt-1 accent-violet"/><span><b>Rendre la boutique visible</b><span className="muted block text-xs mt-1">La vitrine publique et les produits publiés ne sont accessibles que lorsque la boutique est active.</span></span></label>
          <button type="submit" className="btn btn-primary">Enregistrer la boutique</button>
        </form>
      </> : !storeError ? <div className="card p-6 mt-6"><b>Boutique introuvable</b><p className="muted text-sm mt-2">Reconnectez-vous pour générer votre boutique vendeur si elle n’existe pas encore.</p></div> : null}
    </div>
  </DashboardShell>;
}

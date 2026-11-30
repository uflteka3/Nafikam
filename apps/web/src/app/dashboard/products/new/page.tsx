import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";
import { productTypes, currencyFractionDigits } from "@/lib/marketplace";
import { createProductAction } from "@/app/dashboard/products/actions";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function NewProduct({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: store } = supabase && user
    ? await supabase.from("stores").select("default_currency").eq("owner_id", user.id).order("created_at", { ascending: true }).limit(1).maybeSingle()
    : { data: null };
  const currency = store?.default_currency || "XOF";
  const fractionDigits = currencyFractionDigits(currency);
  const priceStep = fractionDigits ? String(1 / 10 ** fractionDigits) : "1";

  return <DashboardShell active="Produits">
    <div className="max-w-3xl">
      <Link href="/dashboard/products" className="text-xs muted inline-flex items-center gap-2"><ArrowLeft size={14}/> Retour aux produits</Link>
      <div className="eyebrow mt-6">Catalogue</div>
      <h1 className="text-3xl font-extrabold mt-2">Nouveau produit</h1>
      <p className="muted text-sm mt-2">Créez une fiche que vous pourrez modifier avant sa publication.</p>
      {params.error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{params.error}</p>}
      <form action={createProductAction} className="card p-6 md:p-8 mt-6 space-y-5">
        <div><label htmlFor="title" className="text-xs font-bold block mb-2">Nom du produit</label><input id="title" name="title" required minLength={2} maxLength={120} className="field" placeholder="Ex. Guide pratique du commerce digital"/></div>
        <div><label htmlFor="slug" className="text-xs font-bold block mb-2">Identifiant URL (facultatif)</label><input id="slug" name="slug" maxLength={80} pattern="[a-zA-Z0-9À-ž -]+" className="field" placeholder="guide-commerce-digital"/><p className="text-xs muted mt-2">Il doit être unique dans votre boutique.</p></div>
        <div><label htmlFor="description" className="text-xs font-bold block mb-2">Description</label><textarea id="description" name="description" maxLength={10000} rows={5} className="field resize-y" placeholder="Présentez le contenu et la valeur du produit."/></div>
        <div className="grid md:grid-cols-2 gap-4">
          <div><label htmlFor="type" className="text-xs font-bold block mb-2">Type</label><select id="type" name="type" className="field">{productTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
          <div><label htmlFor="price" className="text-xs font-bold block mb-2">Prix — devise de la boutique ({currency})</label><input id="price" name="price" type="number" min="0" step={priceStep} required className="field" placeholder={fractionDigits ? "15000.00" : "15000"}/></div>
        </div>
        <label className="flex items-start gap-3 rounded-xl bg-[#f8f7ff] p-4 text-sm"><input name="publish" type="checkbox" className="mt-1 accent-violet"/><span><b>Publier dès l’enregistrement</b><span className="muted block text-xs mt-1">Le produit sera listé dans la marketplace si votre boutique est active.</span></span></label>
        <div className="flex flex-wrap gap-3"><button type="submit" className="btn btn-primary"><Save size={16}/> Enregistrer le produit</button><Link href="/dashboard/products" className="btn btn-light">Annuler</Link></div>
      </form>
    </div>
  </DashboardShell>;
}

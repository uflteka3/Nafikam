import Link from "next/link";
import { notFound } from "next/navigation";
import Brand from "@/components/brand";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatMoney, productTypeLabel } from "@/lib/marketplace";
import { databaseSetupMessage } from "@/lib/supabase/errors";

export default async function PublicStore({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <main className="container py-16"><Brand/><div className="card max-w-xl mx-auto p-8 mt-12"><h1 className="text-2xl font-extrabold">Boutique momentanément indisponible</h1><p className="muted text-sm mt-3">La configuration Supabase de ce site n’est pas complète.</p></div></main>;

  const { data: store, error: storeError } = await supabase.from("nafikam_store_profiles").select("id,name,slug,description,logo_url,cover_url,default_currency").eq("slug", slug).maybeSingle();
  if (storeError) return <main className="container py-16"><Brand/><div role="alert" className="card max-w-xl mx-auto p-8 mt-12"><h1 className="text-2xl font-extrabold">Boutique momentanément indisponible</h1><p className="muted text-sm mt-3">{databaseSetupMessage(storeError)}</p></div></main>;
  if (!store) notFound();

  const { data: products, error } = await supabase.from("nafikam_marketplace_products").select("id,title,slug,description,product_type,price,currency,store_slug,created_at").eq("store_slug", slug).order("created_at", { ascending: false });
  return <main className="min-h-screen bg-[#fbfaff]"><header className="bg-white border-b border-[#f0eff5]"><div className="container h-20 flex items-center justify-between"><Brand/><Link className="text-xs muted" href="/marketplace">Découvrir Nafikam</Link></div></header><section className="container py-14 md:py-20"><div className="max-w-3xl"><div className="eyebrow">Boutique Nafikam</div><h1 className="text-4xl md:text-6xl font-extrabold mt-3">{store.name}</h1><p className="muted leading-7 mt-4 max-w-2xl">{store.description || "Découvrez les ressources numériques de cette boutique."}</p></div>{error && <p role="alert" className="mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{databaseSetupMessage(error)}</p>}{products?.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-12">{products.map((product) => <article key={product.id} className="card p-6"><span className="pill">{productTypeLabel(product.product_type)}</span><h2 className="font-extrabold text-xl mt-4">{product.title}</h2><p className="muted text-sm leading-6 mt-2 line-clamp-4">{product.description || "Ressource numérique proposée par cette boutique."}</p><div className="mt-6 flex items-center justify-between gap-3"><b>{formatMoney(product.price, product.currency || store.default_currency)}</b><span className="text-xs muted">Paiement bientôt disponible</span></div></article>)}</div> : !error && <div className="card p-8 mt-10"><h2 className="font-extrabold">Cette boutique prépare son catalogue.</h2><p className="muted text-sm mt-2">Les produits apparaîtront ici après leur publication.</p></div>}</section><footer className="container py-8 border-t border-[#f0eff5] text-xs muted">© {new Date().getFullYear()} {store.name} · Propulsé par Nafikam</footer></main>;
}

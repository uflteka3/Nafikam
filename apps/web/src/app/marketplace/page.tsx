import Link from "next/link";
import Header from "@/components/header";
import { Search } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatMoney, productTypeLabel } from "@/lib/marketplace";
import { databaseSetupMessage } from "@/lib/supabase/errors";

const PAGE_SIZE = 24;

export default async function Marketplace({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const params = await searchParams;
  const term = (params.q || "").trim().slice(0, 100);
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const supabase = await createSupabaseServerClient();
  let result: { data: any[] | null; error: any; count: number | null } = { data: [], error: null, count: 0 };
  if (supabase) {
    let request = supabase.from("nafikam_marketplace_products").select("id,title,slug,description,product_type,price,currency,store_name,store_slug,store_currency,created_at", { count: "exact" });
    if (term) request = request.ilike("title", `%${term}%`);
    result = await request.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  }
  const products = result.data ?? [];
  const count = result.count ?? 0;
  const pages = Math.ceil(count / PAGE_SIZE);

  return <><Header/><main className="container py-16">
    <div className="text-center max-w-2xl mx-auto"><div className="eyebrow">Découvrir & apprendre</div><h1 className="text-4xl md:text-5xl font-extrabold mt-3">La marketplace des <span className="text-violet">idées qui avancent.</span></h1><p className="muted mt-4 leading-7">Explorez les ressources réellement publiées par les créateurs francophones.</p><form method="get" className="card p-2 flex gap-2 mt-8"><Search className="text-gray-400 m-3"/><input name="q" defaultValue={term} maxLength={100} className="flex-1 outline-none text-sm" placeholder="Rechercher un produit"/><button className="btn btn-primary">Rechercher</button></form></div>
    {result.error && <p role="alert" className="max-w-2xl mx-auto mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{databaseSetupMessage(result.error)}</p>}
    {!supabase && <p role="alert" className="max-w-2xl mx-auto mt-8 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">La configuration Supabase de ce site est requise pour charger les produits.</p>}
    <div className="flex justify-between items-center mt-14"><b>{count} produit{count === 1 ? "" : "s"} publié{count === 1 ? "" : "s"}</b><Link href="/signup" className="text-xs text-violet font-bold">Vendre sur Nafikam →</Link></div>
    {products.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-5">{products.map((product) => <article className="card p-6" key={product.id}><span className="pill">{productTypeLabel(product.product_type)}</span><h2 className="font-extrabold text-xl mt-4">{product.title}</h2><p className="text-xs muted mt-2">Par {product.store_name}</p><p className="muted text-sm leading-6 mt-3 line-clamp-3">{product.description || "Ressource numérique proposée par ce créateur."}</p><div className="flex justify-between items-center mt-5"><b>{formatMoney(product.price, product.currency || product.store_currency)}</b><Link href={`/boutique/${product.store_slug}`} className="text-xs text-violet font-bold">Voir la boutique →</Link></div></article>)}</div> : !result.error && supabase && <div className="card max-w-2xl p-8 mx-auto mt-6 text-center"><h2 className="font-extrabold">{term ? "Aucun résultat" : "La marketplace prépare son lancement"}</h2><p className="muted text-sm mt-2">{term ? "Essayez un autre terme." : "Les produits apparaîtront ici après leur publication par les vendeurs."}</p></div>}
    {pages > 1 && <nav aria-label="Pages de la marketplace" className="flex items-center justify-center gap-3 mt-8"><Link aria-disabled={page <= 1} className={`btn ${page <= 1 ? "btn-light opacity-50 pointer-events-none" : "btn-light"}`} href={`/marketplace?${new URLSearchParams({ ...(term ? { q: term } : {}), page: String(page - 1) })}`}>Précédent</Link><span className="text-xs muted">Page {page} sur {pages}</span><Link aria-disabled={page >= pages} className={`btn ${page >= pages ? "btn-light opacity-50 pointer-events-none" : "btn-light"}`} href={`/marketplace?${new URLSearchParams({ ...(term ? { q: term } : {}), page: String(page + 1) })}`}>Suivant</Link></nav>}
  </main></>;
}

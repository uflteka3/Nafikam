import Link from "next/link";
import { MarketingShell } from "@/components/marketing-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseSetupMessage } from "@/lib/supabase/errors";
import { formatMoney, productTypeLabel } from "@/lib/marketplace";

const PAGE_SIZE = 24;

export default async function Marketplace({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const params = await searchParams;
  const term = (params.q || "").trim().slice(0, 100);
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const supabase = await createSupabaseServerClient();
  let result: { data: any[] | null; error: any; count: number | null } = { data: [], error: null, count: 0 };

  if (supabase) {
    let request = supabase.from("nafikam_marketplace_products").select(
      "id,title,slug,short_description,description,product_type,cover_image_url,currency,price,store_name,store_slug,store_currency,created_at",
      { count: "exact" },
    );
    if (term) request = request.ilike("title", `%${term}%`);
    result = await request.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  }

  const products = result.data ?? [];
  const count = result.count ?? 0;
  const pages = Math.ceil(count / PAGE_SIZE);
  const pageHref = (nextPage: number) => `/marketplace?${new URLSearchParams({ ...(term ? { q: term } : {}), page: String(nextPage) })}`;

  return <MarketingShell><main className="section"><div className="wrap">
    <span className="eyebrow">Le marché des idées</span>
    <h1 className="display" style={{ fontSize: 70, maxWidth: 850 }}>Découvrez des créations qui font avancer.</h1>
    <p className="section-intro">Explorez les produits réellement publiés par les créateurs francophones. Les paiements en ligne seront activés dans une prochaine étape.</p>
    <form method="get" action="/marketplace" className="panel" style={{ marginTop: 28, padding: 14, display: "flex", gap: 12, alignItems: "center" }}>
      <input name="q" defaultValue={term} maxLength={100} aria-label="Rechercher un produit" placeholder="Rechercher un produit" style={{ flex: 1, minWidth: 0, height: 46, border: "1px solid #dce1db", borderRadius: 11, padding: "0 12px" }} />
      <button className="btn btn-lime" type="submit">Rechercher ↗</button>
    </form>
    {result.error && <div className="panel" role="alert" style={{ marginTop: 20, padding: 18 }}><b>Catalogue momentanément indisponible.</b><p className="seller-muted">{databaseSetupMessage(result.error)}</p></div>}
    {!supabase && <div className="panel" role="alert" style={{ marginTop: 20, padding: 18 }}><b>Configuration Supabase requise.</b><p className="seller-muted">Le catalogue réel n’est pas disponible tant que les variables publiques Supabase ne sont pas configurées.</p></div>}
    {products.length ? <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 42, gap: 12 }}><b>{count} produit{count === 1 ? "" : "s"} publié{count === 1 ? "" : "s"}</b><Link href="/signup" className="seller-inline-link">Vendre sur Nafikam ↗</Link></div>
      <div className="feature-grid" style={{ marginTop: 20 }}>{products.map((product) => <article className="feature" key={product.id}>
        {product.cover_image_url ? <img src={product.cover_image_url} alt="" style={{ width: "100%", height: 170, objectFit: "cover", borderRadius: 12, marginBottom: 16 }} /> : <div className="feature-icon">▤</div>}
        <span className="eyebrow">{productTypeLabel(product.product_type)}</span>
        <h3>{product.title}</h3>
        <p>{product.short_description || product.description || "Ressource numérique proposée par ce créateur."}</p>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginTop: 16 }}><b>{formatMoney(product.price, product.currency || product.store_currency)}</b><Link href={`/boutique/${product.store_slug}`} className="seller-inline-link">{product.store_name} ↗</Link></div>
      </article>)}</div>
      {pages > 1 && <nav aria-label="Pages de la marketplace" style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, marginTop: 28 }}><Link aria-disabled={page <= 1} className="btn btn-ghost" href={pageHref(page - 1)}>Précédent</Link><span>Page {page} sur {pages}</span><Link aria-disabled={page >= pages} className="btn btn-ghost" href={pageHref(page + 1)}>Suivant</Link></nav>}
    </> : !result.error && supabase ? <div className="panel" style={{ marginTop: 28 }}><div className="empty-state"><div className="empty-illustration">✳</div><h3>{term ? "Aucun produit correspondant." : "La marketplace ouvre progressivement."}</h3><p>{term ? "Essayez un autre terme." : "Aucun produit n'est inventé pour remplir le catalogue. Les créations apparaîtront après leur publication par les vendeurs."}</p><Link className="btn btn-lime" href="/signup">Devenir vendeur ↗</Link></div></div> : null}
  </div></main></MarketingShell>;
}

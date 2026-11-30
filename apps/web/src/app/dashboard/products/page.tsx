import Link from "next/link";
import { Package, Plus, Search } from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseSetupMessage } from "@/lib/supabase/errors";
import { formatMoney, productTypeLabel } from "@/lib/marketplace";

const PAGE_SIZE = 50;
const statusLabels: Record<string, string> = {
  published: "Publié",
  draft: "Brouillon",
  unpublished: "Dépublié",
  archived: "Archivé",
};

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; created?: string; page?: string }> }) {
  const params = await searchParams;
  const search = (params.q || "").trim().slice(0, 100);
  const statusFilter = ["draft", "published", "unpublished", "archived"].includes(params.status || "") ? params.status! : "all";
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: stores, error: storeError } = supabase && user
    ? await supabase.from("stores").select("id").eq("owner_id", user.id)
    : { data: [], error: null };
  const storeIds = stores?.map((store) => store.id) ?? [];
  const counts = supabase && storeIds.length ? await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).in("store_id", storeIds),
    supabase.from("products").select("id", { count: "exact", head: true }).in("store_id", storeIds).eq("status", "published"),
    supabase.from("products").select("id", { count: "exact", head: true }).in("store_id", storeIds).eq("status", "draft"),
  ]) : [];
  let result: { data: any[] | null; error: any; count: number | null } = { data: [], error: null, count: 0 };
  if (supabase && storeIds.length) {
    let query = supabase.from("products").select("id,title,slug,product_type,price,currency,status,created_at", { count: "exact" }).in("store_id", storeIds);
    if (search) query = query.ilike("title", `%${search}%`);
    if (statusFilter !== "all") query = query.eq("status", statusFilter);
    result = await query.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  }
  const products = result.data ?? [];
  const error = storeError || counts.find((entry) => entry.error)?.error || result.error;
  const pages = Math.ceil((result.count ?? 0) / PAGE_SIZE);
  const queryForPage = (nextPage: number) => new URLSearchParams({ ...(search ? { q: search } : {}), ...(statusFilter !== "all" ? { status: statusFilter } : {}), page: String(nextPage) }).toString();
  const overview = [["Tous", counts[0]?.count ?? 0], ["Publiés", counts[1]?.count ?? 0], ["Brouillons", counts[2]?.count ?? 0]] as const;

  return <DashboardShell active="Produits">
    <div className="flex justify-between items-end flex-wrap gap-4"><div><div className="eyebrow">Catalogue</div><h1 className="text-3xl font-extrabold mt-2">Mes produits</h1><p className="muted text-sm mt-2">Produits et statuts enregistrés dans votre boutique.</p></div><Link href="/dashboard/products/new" className="btn btn-primary"><Plus size={17}/> Nouveau produit</Link></div>
    {params.created && <p role="status" className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">Le produit a été enregistré.</p>}
    {error && <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{databaseSetupMessage(error)}</p>}
    <div className="grid grid-cols-3 gap-3 mt-7">{overview.map(([label, count]) => <div className="card p-4" key={label}><div className="text-xs muted">{label}</div><div className="text-2xl font-extrabold mt-2">{count}</div></div>)}</div>
    <form method="get" className="card mt-5 p-4 flex flex-wrap gap-3 items-center"><div className="field max-w-[360px] flex items-center gap-2"><Search size={15} className="text-gray-400"/><input name="q" defaultValue={search} maxLength={100} className="w-full outline-none text-sm" placeholder="Rechercher un produit"/></div><select name="status" defaultValue={statusFilter} className="field max-w-[210px] text-sm"><option value="all">Tous les statuts</option><option value="published">Publié</option><option value="draft">Brouillon</option><option value="unpublished">Dépublié</option><option value="archived">Archivé</option></select><button className="btn btn-light" type="submit">Filtrer</button></form>
    {products.length ? <div className="card mt-5 overflow-hidden"><div className="table-row text-[10px] uppercase tracking-wider font-bold text-[#aaa8b7]"><span>Produit</span><span>Prix</span><span>Type</span><span>Statut</span></div>{products.map((product) => <div className="table-row" key={product.id}><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-xl bg-[#f0edff] text-violet grid place-items-center"><Package size={18}/></div><div><b>{product.title}</b><div className="text-xs muted">/{product.slug}</div></div></div><b>{formatMoney(product.price, product.currency)}</b><span className="text-sm">{productTypeLabel(product.product_type)}</span><span className="text-xs font-bold">{statusLabels[product.status] ?? product.status}</span></div>)}</div> : !error && <div className="card p-8 mt-5 text-center"><div className="w-12 h-12 rounded-2xl bg-[#f1efff] text-violet grid place-items-center mx-auto"><Package size={22}/></div><h2 className="font-extrabold mt-4">{search || statusFilter !== "all" ? "Aucun produit ne correspond à ce filtre" : "Votre catalogue est prêt à démarrer"}</h2><p className="muted text-sm mt-2">{search || statusFilter !== "all" ? "Essayez une autre recherche ou un autre statut." : "Créez votre première fiche. Un produit n’apparaîtra publiquement que si la boutique est active et le produit publié."}</p>{!search && statusFilter === "all" && <Link href="/dashboard/products/new" className="btn btn-primary mt-5"><Plus size={16}/> Créer un produit</Link>}</div>}
    {pages > 1 && <nav aria-label="Pages des produits" className="flex items-center justify-center gap-3 mt-6"><Link aria-disabled={page <= 1} className={`btn btn-light ${page <= 1 ? "opacity-50 pointer-events-none" : ""}`} href={`/dashboard/products?${queryForPage(page - 1)}`}>Précédent</Link><span className="text-xs muted">Page {page} sur {pages} · {result.count} résultat{result.count === 1 ? "" : "s"}</span><Link aria-disabled={page >= pages} className={`btn btn-light ${page >= pages ? "opacity-50 pointer-events-none" : ""}`} href={`/dashboard/products?${queryForPage(page + 1)}`}>Suivant</Link></nav>}
  </DashboardShell>;
}

import Link from "next/link";
import DashboardShell from "@/components/dashboard-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseSetupMessage } from "@/lib/supabase/errors";
import { formatDate, formatMoney, paymentStatusLabel } from "@/lib/marketplace";

const PAGE_SIZE = 50;

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const params = await searchParams;
  const search = (params.q || "").trim().slice(0, 100);
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: stores, error: storeError } = supabase && user
    ? await supabase.from("stores").select("id").eq("owner_id", user.id)
    : { data: [], error: null };
  const storeIds = stores?.map((store) => store.id) ?? [];
  const stats = supabase && storeIds.length ? await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }).in("store_id", storeIds),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("store_id", storeIds).eq("payment_status", "paid"),
    supabase.from("orders").select("id", { count: "exact", head: true }).in("store_id", storeIds).in("payment_status", ["unpaid", "pending"]),
  ]) : [];
  let result: { data: any[] | null; error: any; count: number | null } = { data: [], error: null, count: 0 };
  if (supabase && storeIds.length) {
    let query = supabase.from("orders").select("id,order_number,buyer_email,total,currency,status,payment_status,created_at", { count: "exact" }).in("store_id", storeIds);
    if (search) query = search.includes("@") ? query.ilike("buyer_email", `%${search}%`) : query.ilike("order_number", `%${search}%`);
    result = await query.order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  }
  const orders = result.data ?? [];
  const total = stats[0]?.count ?? 0;
  const paid = stats[1]?.count ?? 0;
  const pending = stats[2]?.count ?? 0;
  const pages = Math.ceil((result.count ?? 0) / PAGE_SIZE);
  const error = storeError || stats.find((item) => item.error)?.error || result.error;
  const queryString = (nextPage: number) => new URLSearchParams({ ...(search ? { q: search } : {}), page: String(nextPage) }).toString();

  return <DashboardShell active="Commandes">
    <div><div className="eyebrow">Transactions</div><h1 className="text-3xl font-extrabold mt-2">Commandes</h1><p className="muted text-sm mt-2">Consultez les commandes enregistrées dans votre boutique.</p></div>
    {error && <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{databaseSetupMessage(error)}</p>}
    <div className="grid sm:grid-cols-3 gap-4 mt-7">{[["Toutes", total], ["Payées", paid], ["À payer", pending]].map(([title, count]) => <div className="card p-5" key={title}><div className="text-xs muted">{title}</div><div className="stat-number mt-2">{count}</div></div>)}</div>
    <form method="get" className="card mt-5 p-4 flex gap-3"><input name="q" defaultValue={search} maxLength={100} className="field" placeholder="Numéro de commande ou e-mail"/><button className="btn btn-light" type="submit">Rechercher</button></form>
    {orders.length ? <div className="card mt-5 overflow-hidden"><div className="table-row text-[10px] uppercase font-bold text-[#aaa8b7]"><span>Référence / Client</span><span>Date</span><span>Total</span><span>Paiement</span></div>{orders.map((order) => <div className="table-row" key={order.id}><div><b>{order.order_number}</b><div className="text-xs muted mt-1">{order.buyer_email}</div></div><span className="text-sm">{formatDate(order.created_at)}</span><b>{formatMoney(order.total, order.currency)}</b><span className="text-xs font-bold">{paymentStatusLabel(order.payment_status)}</span></div>)}</div> : !error && <div className="card p-8 mt-5 text-center"><h2 className="font-extrabold">{search ? "Aucune commande correspondante" : "Aucune commande enregistrée"}</h2><p className="muted text-sm mt-2">Les paiements ne sont pas encore configurés. Nafikam ne crée pas de commandes ou de paiements fictifs.</p></div>}
    {pages > 1 && <nav aria-label="Pages des commandes" className="flex items-center justify-center gap-3 mt-6"><Link aria-disabled={page <= 1} className={`btn btn-light ${page <= 1 ? "opacity-50 pointer-events-none" : ""}`} href={`/dashboard/orders?${queryString(page - 1)}`}>Précédent</Link><span className="text-xs muted">Page {page} sur {pages} · {result.count} résultat{result.count === 1 ? "" : "s"}</span><Link aria-disabled={page >= pages} className={`btn btn-light ${page >= pages ? "opacity-50 pointer-events-none" : ""}`} href={`/dashboard/orders?${queryString(page + 1)}`}>Suivant</Link></nav>}
  </DashboardShell>;
}

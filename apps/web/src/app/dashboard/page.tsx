import Link from "next/link";
import { ChartNoAxesCombined, Package, Plus, ShoppingBag, Users, Wallet } from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseSetupMessage } from "@/lib/supabase/errors";
import { formatDate, formatMoney, paymentStatusLabel } from "@/lib/marketplace";

export default async function Dashboard() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: stores, error: storesError } = supabase && user
    ? await supabase.from("stores").select("id,default_currency").eq("owner_id", user.id).order("created_at", { ascending: true })
    : { data: [], error: null };
  const storeIds = stores?.map((store) => store.id) ?? [];
  const metricResults = supabase && storeIds.length
    ? await Promise.all(storeIds.map((storeId) => supabase.rpc("get_seller_metrics", { p_store_id: storeId })))
    : [];
  const metricsError = metricResults.find((result) => result.error)?.error ?? null;
  const metricRows = metricResults.flatMap((result) => result.data ?? []);
  const hasMetrics = storeIds.length > 0 && !metricsError && metricRows.length === storeIds.length;
  const fallbackCounts = supabase && storeIds.length && metricsError ? await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }).in("store_id", storeIds),
    supabase.from("products").select("id", { count: "exact", head: true }).in("store_id", storeIds),
    supabase.from("customers").select("id", { count: "exact", head: true }).in("store_id", storeIds),
  ]) : [];
  const { data: recentOrders, error: ordersError } = supabase && storeIds.length
    ? await supabase.from("orders").select("id,order_number,buyer_email,total,currency,status,payment_status,created_at").in("store_id", storeIds).order("created_at", { ascending: false }).limit(5)
    : { data: [], error: null };
  const fallbackError = fallbackCounts.find((result) => result.error)?.error;
  const error = storesError || ordersError || fallbackError;
  const currency = stores?.[0]?.default_currency || "XOF";
  const revenueByCurrency = new Map<string, number>();
  for (const row of metricRows) {
    const current = revenueByCurrency.get(row.currency) || 0;
    revenueByCurrency.set(row.currency, current + Number(row.revenue || 0));
  }
  const revenue = hasMetrics
    ? Array.from(revenueByCurrency, ([code, amount]) => formatMoney(amount, code)).join(" + ") || formatMoney(0, currency)
    : "—";
  const sumMetric = (key: "total_orders" | "total_products" | "total_customers", fallbackIndex: number) => hasMetrics
    ? metricRows.reduce((sum, row) => sum + Number(row[key] || 0), 0)
    : fallbackCounts[fallbackIndex]?.count ?? 0;
  const displayName = String(user?.user_metadata?.full_name || user?.email?.split("@")[0] || "vendeur");
  const stats = [
    ["Revenus confirmés", revenue, Wallet],
    ["Commandes", String(sumMetric("total_orders", 0)), ShoppingBag],
    ["Produits", String(sumMetric("total_products", 1)), Package],
    ["Clients", String(sumMetric("total_customers", 2)), Users],
  ] as const;

  return <DashboardShell>
    <div className="flex flex-wrap justify-between gap-4 items-end"><div><div className="eyebrow">Espace vendeur</div><h1 className="text-3xl font-extrabold mt-2">Bonjour, {displayName}.</h1><p className="muted text-sm mt-2">Les indicateurs couvrent vos boutiques et leurs devises sont séparées.</p></div><Link href="/dashboard/products/new" className="btn btn-primary"><Plus size={17}/> Ajouter un produit</Link></div>
    {error && <p role="alert" className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{databaseSetupMessage(error)}</p>}
    {metricsError && <p role="status" className="mt-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-900">Les compteurs restent disponibles, mais le revenu agrégé nécessite l’application de la migration Supabase additive approuvée.</p>}
    <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-8">{stats.map(([title, value, Icon]) => <div className="card p-5" key={title}><div className="flex justify-between"><span className="text-xs muted">{title}</span><span className="w-9 h-9 rounded-xl bg-[#f1efff] text-violet grid place-items-center"><Icon size={17}/></span></div><div className="stat-number mt-4">{value}</div><p className="text-[11px] muted mt-2">{!supabase || !user ? "Données temporairement indisponibles" : "Données réelles de votre boutique"}</p></div>)}</div>
    <div className="grid xl:grid-cols-[1.3fr_.7fr] gap-5 mt-5"><section className="card p-6"><div className="flex justify-between items-center"><div><b>Commandes récentes</b><p className="text-xs muted mt-1">Les cinq dernières commandes enregistrées</p></div><Link href="/dashboard/orders" className="text-xs text-violet font-bold">Tout voir →</Link></div>{storesError || ordersError ? <p role="alert" className="text-sm text-amber-800 bg-amber-50 rounded-xl p-4 mt-4">{databaseSetupMessage(storesError || ordersError)}</p> : !supabase ? <p className="text-sm muted py-8">Configurez Supabase pour charger vos commandes réelles.</p> : recentOrders?.length ? <div className="mt-4">{recentOrders.map((order) => <div className="flex flex-wrap items-center gap-3 justify-between py-4 border-t border-[#f0eff5]" key={order.id}><div><b className="text-sm">{order.order_number}</b><div className="text-xs muted mt-1">{order.buyer_email} · {formatDate(order.created_at)}</div></div><b>{formatMoney(order.total, order.currency)}</b><span className="pill">{paymentStatusLabel(order.payment_status)}</span></div>)}</div> : <div className="py-10 text-center"><ShoppingBag size={24} className="text-violet mx-auto"/><p className="font-bold mt-3">Aucune commande pour le moment</p><p className="text-xs muted mt-1">Les commandes confirmées apparaîtront ici.</p></div>}</section>
      <section className="card p-6"><div className="flex items-center gap-3"><span className="w-10 h-10 rounded-xl bg-[#f1efff] text-violet grid place-items-center"><ChartNoAxesCombined size={19}/></span><div><b>Votre activité</b><p className="text-xs muted mt-1">Vue de démarrage</p></div></div><p className="text-sm leading-6 muted mt-5">Les ventes et les indicateurs deviennent disponibles à mesure que des données réelles sont enregistrées. Aucun chiffre de démonstration n’est mélangé à votre compte.</p><Link href="/dashboard/store" className="text-xs text-violet font-bold block mt-5">Configurer ma boutique →</Link></section></div>
  </DashboardShell>;
}

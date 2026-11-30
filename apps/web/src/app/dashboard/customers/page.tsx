import Link from "next/link";
import DashboardShell from "@/components/dashboard-shell";
import { Users } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { databaseSetupMessage } from "@/lib/supabase/errors";
import { formatDate } from "@/lib/marketplace";

const PAGE_SIZE = 50;

export default async function Customers({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const params = await searchParams;
  const requestedPage = Number.parseInt(params.page || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  const { data: stores, error: storeError } = supabase && user ? await supabase.from("stores").select("id").eq("owner_id", user.id) : { data: [], error: null };
  const storeIds = stores?.map((store) => store.id) ?? [];
  const result = supabase && storeIds.length ? await supabase.from("customers").select("id,email,full_name,created_at", { count: "exact" }).in("store_id", storeIds).order("created_at", { ascending: false }).range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1) : { data: [], error: null, count: 0 };
  const customers = result.data ?? [];
  const total = result.count ?? 0;
  const pages = Math.ceil(total / PAGE_SIZE);
  const error = storeError || result.error;
  return <DashboardShell active="Clients"><div><div className="eyebrow">Relation client</div><h1 className="text-3xl font-extrabold mt-2">Clients</h1><p className="muted text-sm mt-2">Les coordonnées associées aux commandes de votre boutique.</p></div>{error && <p role="alert" className="mt-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{databaseSetupMessage(error)}</p>}<div className="grid sm:grid-cols-2 gap-4 mt-7"><div className="card p-5"><div className="text-xs muted">Clients enregistrés</div><div className="stat-number mt-2">{total}</div></div><div className="card p-5"><div className="text-xs muted">Données privées</div><div className="text-sm font-bold mt-3">Visibles uniquement dans votre boutique</div></div></div>{customers.length ? <div className="card mt-5 overflow-hidden"><div className="table-row text-[10px] uppercase font-bold text-[#aaa8b7]"><span>Client</span><span>Première activité</span></div>{customers.map((customer) => <div className="table-row" key={customer.id}><div className="flex items-center gap-3"><span className="w-9 h-9 rounded-full bg-[#e9e3ff] text-violet font-bold grid place-items-center">{(customer.full_name || customer.email).slice(0, 1).toUpperCase()}</span><span><b>{customer.full_name || "Client"}</b><span className="block text-xs muted mt-1">{customer.email}</span></span></div><span className="text-sm">{formatDate(customer.created_at)}</span></div>)}</div> : !error && <div className="card mt-5 p-8 text-center"><div className="w-12 h-12 rounded-2xl bg-[#f1efff] text-violet grid place-items-center mx-auto"><Users size={22}/></div><h2 className="font-extrabold mt-4">Pas encore de client à afficher</h2><p className="muted text-sm max-w-lg mx-auto mt-2">Les profils clients apparaîtront après la mise en place du parcours de paiement. Nafikam ne crée pas de ventes fictives.</p></div>}{pages > 1 && <nav aria-label="Pages des clients" className="flex items-center justify-center gap-3 mt-6"><Link aria-disabled={page <= 1} className={`btn btn-light ${page <= 1 ? "opacity-50 pointer-events-none" : ""}`} href={`/dashboard/customers?page=${page - 1}`}>Précédent</Link><span className="text-xs muted">Page {page} sur {pages}</span><Link aria-disabled={page >= pages} className={`btn btn-light ${page >= pages ? "opacity-50 pointer-events-none" : ""}`} href={`/dashboard/customers?page=${page + 1}`}>Suivant</Link></nav>}</DashboardShell>;
}

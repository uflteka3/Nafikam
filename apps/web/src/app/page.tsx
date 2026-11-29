import Link from "next/link";
import { ArrowUpRight, Check, Globe2, ShieldCheck, Smartphone, Store, Zap } from "lucide-react";

const features = [
  ["Paiements adaptés à l'Afrique", "Préparez vos ventes avec Mobile Money et cartes, selon les pays et prestataires activés.", Smartphone],
  ["Votre boutique en quelques minutes", "Présentez ebooks, formations, fichiers, licences et offres numériques.", Store],
  ["Livraison numérique automatisée", "Donnez aux clients un accès sécurisé à leurs achats après confirmation du paiement.", ShieldCheck],
  ["Des outils pour grandir", "Suivez vos ventes, développez votre audience et automatisez vos opérations.", Zap],
] as const;

export default function Home() {
  return <main className="min-h-screen overflow-hidden">
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
      <Link href="/" className="flex items-center gap-2 text-2xl font-black tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#5B4BDB] text-white">N</span>NAFIKAM</Link>
      <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex"><a href="#fonctionnalites">Fonctionnalités</a><a href="#vendeurs">Pour les vendeurs</a><a href="#paiements">Paiements</a></div>
      <Link href="/dashboard" className="rounded-xl bg-[#5B4BDB] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200">Accéder à l'espace démo <ArrowUpRight className="ml-1 inline" size={16}/></Link>
    </nav>
    <section className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-24 pt-16 md:grid-cols-[1.05fr_.95fr] md:pt-24">
      <div>
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-xs font-semibold text-[#5B4BDB]"><Globe2 size={14}/> LE COMMERCE DIGITAL, À L'ÉCHELLE DE L'AFRIQUE</div>
        <h1 className="max-w-2xl text-5xl font-black leading-[1.06] tracking-tight md:text-7xl">Vos idées méritent <span className="text-[#5B4BDB]">de se vendre.</span></h1>
        <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">Créez votre boutique, vendez vos produits numériques et développez votre activité depuis un seul espace.</p>
        <div className="mt-9 flex flex-wrap gap-3"><Link href="/dashboard" className="rounded-xl bg-[#5B4BDB] px-6 py-4 font-bold text-white shadow-xl shadow-violet-200">Découvrir NAFIKAM <ArrowUpRight className="ml-2 inline" size={18}/></Link><a href="#fonctionnalites" className="rounded-xl border border-slate-200 bg-white px-6 py-4 font-bold text-slate-700">Explorer les outils</a></div>
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500"><span><Check className="mr-1 inline text-emerald-600" size={16}/> Boutique personnalisable</span><span><Check className="mr-1 inline text-emerald-600" size={16}/> Produits numériques</span></div>
      </div>
      <div className="relative">
        <div className="absolute -inset-8 rounded-[3rem] bg-gradient-to-br from-violet-200/70 via-white to-emerald-100 blur-2xl"/>
        <div className="relative rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-slate-200/80">
          <div className="flex items-center justify-between border-b border-slate-100 pb-5"><div><p className="text-xs text-slate-400">VOTRE ESPACE VENDEUR</p><p className="mt-1 text-lg font-bold">Vue d'ensemble</p></div><div className="rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold text-[#5B4BDB]">Démo interface</div></div>
          <div className="grid grid-cols-2 gap-3 py-5">{[["Ventes du mois","1 245 000 F"],["Commandes","128"],["Produits actifs","12"],["Conversion","4,8 %"]].map(([a,b])=><div key={a} className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">{a}</p><p className="mt-2 text-xl font-black">{b}</p></div>)}</div>
          <div className="rounded-2xl bg-[#17152B] p-5 text-white"><p className="text-sm text-violet-200">Performance des ventes</p><div className="mt-5 flex h-28 items-end gap-2">{[35,52,43,68,48,82,61,95,72,100,76,88].map((h,i)=><div key={i} style={{height:`${h}%`}} className="flex-1 rounded-t-md bg-gradient-to-t from-violet-500 to-emerald-300"/>)}</div><div className="mt-3 flex justify-between text-xs text-slate-400"><span>Début du mois</span><span>Aujourd'hui</span></div></div>
        </div>
      </div>
    </section>
    <section id="fonctionnalites" className="bg-white py-24"><div className="mx-auto max-w-7xl px-6"><p className="text-sm font-bold uppercase tracking-widest text-[#5B4BDB]">Une plateforme, vos ambitions</p><h2 className="mt-4 max-w-2xl text-4xl font-black tracking-tight">Tout ce qu'il faut pour vendre en ligne, au même endroit.</h2><div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">{features.map(([title,desc,Icon])=><article key={title} className="rounded-2xl border border-slate-100 bg-[#fafbff] p-6"><div className="grid h-12 w-12 place-items-center rounded-xl bg-violet-100 text-[#5B4BDB]"><Icon size={22}/></div><h3 className="mt-5 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{desc}</p></article>)}</div></div></section>
    <section id="vendeurs" className="mx-auto max-w-7xl px-6 py-24"><div className="rounded-3xl bg-[#17152B] px-8 py-14 text-white md:px-16"><p className="text-sm font-bold uppercase tracking-widest text-emerald-300">NAFIKAM POUR LES CRÉATEURS</p><h2 className="mt-4 max-w-2xl text-4xl font-black">Transformez votre savoir-faire en revenus.</h2><p className="mt-5 max-w-xl leading-7 text-slate-300">Un ebook, une formation, un template ou un fichier : préparez votre offre et construisez votre activité digitale.</p><Link href="/dashboard" className="mt-8 inline-flex rounded-xl bg-white px-6 py-4 font-bold text-[#17152B]">Voir l'espace vendeur <ArrowUpRight className="ml-2" size={18}/></Link></div></section>
    <footer id="paiements" className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-slate-500 md:flex-row md:items-center md:justify-between"><span className="font-black tracking-tight text-slate-900">NAFIKAM</span><span>Le commerce digital, pensé pour l'Afrique francophone.</span><span>© {new Date().getFullYear()} NAFIKAM</span></div></footer>
  </main>;
}

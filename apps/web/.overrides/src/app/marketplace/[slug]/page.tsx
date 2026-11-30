import Link from "next/link";
import Header from "../../../components/header";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { formatMoney, productTypeLabel } from "../../../lib/marketplace";
import { ArrowLeft, Download, ShieldCheck, Store } from "lucide-react";

type Product = {
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  product_type: string;
  cover_image_url: string | null;
  currency: string;
  price: number | string;
  store_name: string;
  store_slug: string;
};

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createSupabaseServerClient();
  let product: Product | null = null;

  if (supabase) {
    const { data } = await supabase
      .from("nafikam_marketplace_products")
      .select("title,slug,short_description,description,product_type,cover_image_url,currency,price,store_name,store_slug")
      .eq("slug", slug)
      .maybeSingle();
    product = data as Product | null;
  }

  if (!product) {
    return <><Header /><main className="market-content"><h1>Produit introuvable</h1><Link href="/marketplace">Retour au marché</Link></main></>;
  }

  return <>
    <Header />
    <main className="market-content">
      <Link href="/marketplace" className="back-link"><ArrowLeft size={15} /> Retour au marché</Link>
      <div className="product-detail">
        <div className="product-detail-cover">
          {product.cover_image_url
            ? <img src={product.cover_image_url} alt={product.title} />
            : <div className="market-cover-placeholder"><Store size={38} /><span>NAFIKAM</span></div>}
        </div>
        <div className="product-detail-copy">
          <span className="soft-pill">{productTypeLabel(product.product_type)}</span>
          <h1>{product.title}</h1>
          {product.short_description && <p>{product.short_description}</p>}
          <div className="product-detail-price">{formatMoney(product.price, product.currency)}</div>
          <div className="product-trust">
            <span><ShieldCheck size={17} /> Paiement sécurisé à l’activation du prestataire</span>
            <span><Download size={17} /> Livraison numérique prévue par le vendeur</span>
          </div>
          <div className="payment-notice">La fiche produit est publiée. Le paiement en ligne et la livraison automatique nécessitent encore la configuration et les tests d’un prestataire de paiement.</div>
          <Link href="/login" className="primary-btn">Se connecter pour continuer</Link>
          <div className="seller-note">Proposé par <Link href={`/boutique/${product.store_slug}`}><b>{product.store_name || "Créateur NAFIKAM"}</b></Link></div>
        </div>
      </div>
      <section className="product-description"><h2>À propos de ce produit</h2><p>{product.description || product.short_description || "Description à venir."}</p></section>
    </main>
  </>;
}

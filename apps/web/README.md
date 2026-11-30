# NAFIKAM — application web

Application Next.js 15, TypeScript et Tailwind pour la vente de produits numériques en Afrique francophone.

## Démarrer

Depuis `apps/web`, installer les dépendances puis lancer `npm run dev`.

Configurer `NEXT_PUBLIC_SUPABASE_URL` (URL complète ou référence de projet) et `NEXT_PUBLIC_SUPABASE_ANON_KEY` (clé publique anon/publishable). Ne jamais utiliser `SUPABASE_KEY`, une clé secret ou `service_role` dans une variable `NEXT_PUBLIC_*`. Un compte peut nécessiter la confirmation de son e-mail selon les réglages Supabase Auth.

## Schéma Supabase

La migration de l’étape 1 se trouve dans `../../supabase/migrations/20261130180100_marketplace_stage_one.sql`. Relisez-la et appliquez-la explicitement depuis votre workflow Supabase avant d’utiliser l’authentification et les pages vendeur. Elle crée les profils, boutiques, produits, commandes, clients, paiements, événements de paiement normalisés, fichiers privés et politiques RLS. Elle n’est pas appliquée automatiquement par le site.

## Routes

- `/` : site public Nafikam.
- `/login`, `/signup` : authentification vendeur Supabase.
- `/marketplace` : produits actuellement publiés.
- `/boutique/:slug` : vitrine publique d’une boutique publiée.
- `/dashboard` : indicateurs issus de la boutique connectée.
- `/dashboard/products` et `/dashboard/products/new` : catalogue et création de produits.
- `/dashboard/orders`, `/dashboard/customers`, `/dashboard/store` : commandes, clients et configuration de boutique.
- `/api/health` : contrôle de disponibilité.

Les achats, la livraison sécurisée au client et les retraits ne sont pas activés tant qu’un prestataire de paiement et ses webhooks ne sont pas configurés. Aucun paiement n’est simulé. Les clés de paiement et les clés Supabase privilégiées ne doivent jamais être envoyées au navigateur.

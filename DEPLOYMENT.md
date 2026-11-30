# Déploiement NAFIKAM — GitHub + Vercel

## 1. Envoyer le code sur GitHub
Le dépôt Nafikam est déjà relié à GitHub. Pour un nouveau clone, garder `origin` pointé sur le dépôt du projet et pousser sur `main`; ne jamais committer de fichier `.env.local`, clé privée ou secret de prestataire.

## 2. Importer dans Vercel
1. Ouvrir https://vercel.com/new et connecter GitHub.
2. Sélectionner le dépôt `nafikam`.
3. Dans **Root Directory**, choisir `apps/web`.
4. Framework : Next.js (détection automatique), Build command : `npm run build`.
5. Dans les variables d’environnement Vercel, définir `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` avec l’URL du projet Nafikam et sa clé publiable (ou clé anon historique). Ne jamais utiliser une clé `secret` ou `service_role` dans ces variables.
6. Relire puis appliquer explicitement la migration additive `supabase/migrations/20261130190000_nafikam_app_integration.sql` sur le projet Supabase connecté avant d’activer les pages publiques et les agrégats vendeur.

## 3. Pages de vérification
- `/` : accueil ; `/dashboard` : aperçu vendeur ; `/dashboard/products` : catalogue ; `/login` et `/signup` : authentification ; `/marketplace` : découverte publique ; `/boutique/:slug` : vitrine publique ; `/api/health` : état du service.

## 4. Avant la mise en production commerciale
Avec les variables publiques et la migration d’intégration appliquées, le socle persiste les comptes, produits et boutiques via le schéma Supabase existant. Il n’encaisse pas encore de paiement et n’active pas le checkout, la livraison sécurisée de fichiers payants, les remboursements, les retraits, les e-mails transactionnels ou l’administration commerciale. Ces fonctions nécessitent un fournisseur et des webhooks vérifiés. Le dossier Laravel est un socle séparé : il n’est pas hébergé par le déploiement frontend Vercel.

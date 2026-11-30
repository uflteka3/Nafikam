# TODO Nafikam — étape 1 approuvée

> Le dépôt contient le socle vendeur de l’étape 1, adapté au schéma Supabase Nafikam déjà actif. Les migrations additives d’intégration et de restriction RPC ont été appliquées après confirmation de l’utilisateur; les fonctions commerciales avancées restent à construire.

## Authentification vendeur et boutique
- [x] Relier l’inscription et la connexion à Supabase Auth, en utilisant le trigger de profil déjà présent.
- [x] Créer la première boutique inactive après l’authentification, de façon idempotente, sans remplacer le trigger existant.
- [x] Protéger l’espace vendeur et afficher des erreurs d’authentification/configuration compréhensibles.

## Intégration du schéma Supabase existant
- [x] Aligner les pages et actions sur les colonnes existantes : `stores.default_currency/is_active`, `products.title/product_type/price`, `orders.order_number/buyer_email/total/payment_status`.
- [x] Conserver les tables, politiques RLS, triggers et vues du projet existant; retirer du dépôt la migration générique incompatible qui n’a jamais été appliquée.
- [x] Créer les deux vues publiques limitées et la RPC de métriques vendeur en `security invoker`; migration appliquée au projet Supabase Nafikam le 30 novembre 2026.
- [x] Révoquer le droit `EXECUTE` de `anon` sur `public.get_seller_metrics(uuid)` via la migration de suivi; contrôle confirmé : `anon=false`, `authenticated=true`, `security_definer=false`.
- [ ] Renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`/clé publiable dans l’environnement de déploiement, sans committer de `.env.local`.

## Gestion du catalogue et vitrines publiques
- [x] Lister, rechercher et filtrer les produits du vendeur depuis les tables réelles, avec compteurs exacts, pagination et statuts existants.
- [x] Créer des produits avec validation du type et du prix selon la devise de la boutique; enregistrer les noms/colonnes actuels de Supabase.
- [x] Permettre au vendeur de modifier le nom, le slug, la description et la visibilité de sa boutique.
- [x] Raccorder la marketplace, les fiches produit et les vitrines aux vues publiques dédiées, sans accorder une lecture anonyme générale sur les tables produits/boutiques.

## Tableau de bord et opérations
- [x] Lire les commandes/clients du vendeur à travers les règles RLS existantes et afficher `payment_status` distinct de l’état de commande.
- [x] Prévoir des compteurs exacts de repli et relier le revenu à la RPC appliquée; valider les résultats sur un compte authentifié après configuration des variables.
- [x] Ne pas simuler de paiement, marquer une commande comme payée via l’application ni proposer un retrait réel sans prestataire configuré.
- [ ] Connecter un fournisseur de paiement, ses webhooks signés, remboursements et le registre de règlement avant tout checkout réel.

## Vérifications et portée
- [x] Relancer TypeScript, le vrai `npm run build` (avec le `prebuild` de production) et les vérifications HTTP après l’adaptation au schéma actif.
- [ ] Tester la connexion réelle, le catalogue, les vitrines et les métriques après configuration des variables publiques Supabase.
- [ ] Étape 1 seulement : checkout, livraison sécurisée, retraits, marketing avancé, affiliés, abonnements et autres modules Maketou/Chariow ne sont pas encore implémentés dans l’interface.

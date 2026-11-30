# TODO Nafikam — étape 1 approuvée

> Le dépôt contient le socle vendeur de l’étape 1, désormais adapté au schéma Supabase Nafikam déjà actif. La migration additive d’intégration est fournie pour revue, mais n’a pas été appliquée à la base partagée. Les fonctions commerciales avancées restent à construire.

## Authentification vendeur et boutique
- [x] Relier l’inscription et la connexion à Supabase Auth, en utilisant le trigger de profil déjà présent.
- [x] Créer la première boutique inactive après l’authentification, de façon idempotente, sans remplacer le trigger existant.
- [x] Protéger l’espace vendeur et afficher des erreurs d’authentification/configuration compréhensibles.

## Intégration du schéma Supabase existant
- [x] Aligner les pages et actions sur les colonnes existantes : `stores.default_currency/is_active`, `products.title/product_type/price`, `orders.order_number/buyer_email/total/payment_status`.
- [x] Conserver les tables, politiques RLS, triggers et vues du projet existant; retirer du dépôt la migration générique incompatible qui n’a jamais été appliquée.
- [x] Préparer une migration additive avec deux vues publiques limitées (boutiques actives, produits publiés et listés) et une RPC de métriques vendeur en `security invoker`.
- [ ] Relire et appliquer explicitement cette migration après confirmation; aucun DDL n’a encore été exécuté sur la base partagée.
- [ ] Renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`/clé publiable dans l’environnement de déploiement, sans committer de `.env.local`.

## Gestion du catalogue et vitrines publiques
- [x] Lister, rechercher et filtrer les produits du vendeur depuis les tables réelles, avec compteurs exacts, pagination et statuts existants.
- [x] Créer des produits avec validation du type et du prix selon la devise de la boutique; enregistrer les noms/colonnes actuels de Supabase.
- [x] Permettre au vendeur de modifier le nom, le slug, la description et la visibilité de sa boutique.
- [x] Raccorder la marketplace et les vitrines aux vues publiques dédiées prévues par la migration, sans accorder une lecture anonyme générale aux tables sources.

## Tableau de bord et opérations
- [x] Lire les commandes/clients du vendeur à travers les règles RLS existantes et afficher `payment_status` distinct de l’état de commande.
- [x] Prévoir des compteurs exacts de repli; le revenu agrégé nécessite que la migration RPC soit appliquée.
- [x] Ne pas simuler de paiement, marquer une commande comme payée via l’application ni proposer un retrait réel sans prestataire configuré.
- [ ] Connecter un fournisseur de paiement, ses webhooks signés, remboursements et le registre de règlement avant tout checkout réel.

## Vérifications et portée
- [x] Relancer TypeScript, le vrai `npm run build` (avec le `prebuild` de production) et les vérifications HTTP après l’adaptation au schéma actif.
- [ ] Tester la connexion réelle, le catalogue, les vitrines et les métriques après validation/applique de la migration et configuration des variables publiques.
- [ ] Étape 1 seulement : checkout, livraison sécurisée, retraits, marketing avancé, affiliés, abonnements et autres modules Maketou/Chariow ne sont pas encore implémentés dans l’interface.

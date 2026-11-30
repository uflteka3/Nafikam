# NAFIKAM

Plateforme de vente de produits numériques en construction pour les marchés d’Afrique francophone.

- `apps/web` : application Next.js à déployer avec `apps/web` comme Root Directory.
- `apps/api` : socle Laravel pour les futurs services métier.
- `infra` : PostgreSQL et Redis pour le développement local.
- `supabase/migrations/` : migrations versionnées du schéma Nafikam. Les migrations d’intégration `20261130190000_nafikam_app_integration.sql` et de suivi `20261130194400_revoke_anon_seller_metrics.sql` ont été appliquées au projet Supabase Nafikam le 30 novembre 2026 après approbation; le build n’exécute jamais de migration SQL.
- `DEPLOYMENT.md` : procédure GitHub + Vercel et configuration des variables d’environnement.

Le socle web comprend l’authentification vendeur Supabase, la gestion du catalogue, les paramètres de boutique, la marketplace publique alimentée par des vues restreintes, ainsi que les vues de commandes/clients protégées par les politiques RLS existantes. Les migrations ajoutent des vues publiques limitées et une RPC de métriques vendeur sans recréer ni modifier les tables ou politiques existantes. Le contrôle après correction confirme que `anon` ne peut plus exécuter `public.get_seller_metrics(uuid)`, que `authenticated` le peut toujours et que la fonction reste `SECURITY INVOKER`. Les paiements, webhooks, achats, livraison sécurisée et retraits ne sont pas opérationnels tant qu’un prestataire n’a pas été choisi et configuré. Ne jamais exposer une clé Supabase secret/service_role dans le navigateur.

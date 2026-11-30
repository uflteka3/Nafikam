# NAFIKAM

Plateforme de vente de produits numériques en construction pour les marchés d’Afrique francophone.

- `apps/web` : application Next.js à déployer avec `apps/web` comme Root Directory.
- `apps/api` : socle Laravel pour les futurs services métier.
- `infra` : PostgreSQL et Redis pour le développement local.
- `supabase/migrations/` : migration additive d’intégration destinée au schéma Nafikam déjà présent dans le projet Supabase. Elle doit être relue puis appliquée explicitement; aucune écriture distante n’est faite au build.
- `DEPLOYMENT.md` : procédure GitHub + Vercel et configuration des variables d’environnement.

Le socle web comprend l’authentification vendeur Supabase, la gestion du catalogue, les paramètres de boutique, la marketplace publique alimentée par des vues restreintes, ainsi que les vues de commandes/clients protégées par les politiques RLS existantes. La migration ajoutée crée des vues publiques limitées et une RPC de métriques vendeur; elle ne recrée ni ne modifie les tables ou politiques existantes. Les paiements, webhooks, achats, livraison sécurisée et retraits ne sont pas opérationnels tant qu’un prestataire n’a pas été choisi et configuré. Ne jamais exposer une clé Supabase secret/service_role dans le navigateur.

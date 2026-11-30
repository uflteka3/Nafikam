# NAFIKAM

Plateforme de vente de produits numériques en construction pour les marchés d’Afrique francophone.

- `apps/web` : application Next.js à déployer avec `apps/web` comme Root Directory.
- `apps/api` : socle Laravel pour les futurs services métier.
- `infra` : PostgreSQL et Redis pour le développement local.
- `supabase/migrations/` : schéma PostgreSQL et politiques RLS versionnés. La migration doit être relue puis appliquée explicitement ; aucune écriture distante n’est faite au build.
- `DEPLOYMENT.md` : procédure GitHub + Vercel.

Le socle web comprend l’authentification vendeur Supabase, la gestion du catalogue, les paramètres de boutique, la marketplace publique alimentée par les produits publiés et les vues de commandes/clients protégées par les politiques RLS. Les paiements, webhooks, achats, livraison sécurisée et retraits ne sont pas opérationnels tant qu’un prestataire n’a pas été choisi et configuré. Ne jamais exposer une clé Supabase secret/service_role dans le navigateur.

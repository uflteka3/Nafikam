# NAFIKAM
Plateforme en construction pour vendre des produits numériques sur les marchés d'Afrique francophone.

- `apps/web` : application Next.js déployable sur Vercel. Définir `apps/web` comme Root Directory.
- `apps/api` : premier socle Laravel pour les futurs services métier.
- `infra` : PostgreSQL et Redis pour le développement local.
- `DEPLOYMENT.md` : procédure GitHub + Vercel.

La préversion comprend l'accueil, un aperçu vendeur, un formulaire produit non persistant, une page de connexion de démonstration et `/api/health`. Authentification réelle, base de données, paiements, stockage privé, commandes, retraits et administration restent à implémenter et tester avant exploitation commerciale.

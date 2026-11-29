# Déploiement NAFIKAM — GitHub + Vercel

## 1. Envoyer le code sur GitHub
1. Créer un dépôt GitHub `nafikam` (privé recommandé pendant le développement).
2. Décompresser le projet et ouvrir un terminal dans le dossier `nafikam`.
3. Exécuter :

```bash
git init
git add .
git commit -m "Initial NAFIKAM application"
git branch -M main
git remote add origin https://github.com/VOTRE-PSEUDO/nafikam.git
git push -u origin main
```
Remplacer `VOTRE-PSEUDO` par l'identifiant GitHub.

## 2. Importer dans Vercel
1. Ouvrir https://vercel.com/new et connecter GitHub.
2. Sélectionner le dépôt `nafikam`.
3. Dans **Root Directory**, choisir `apps/web`.
4. Framework : Next.js (détection automatique), Build command : `npm run build`.
5. Cliquer sur **Deploy**.

## 3. Pages de vérification
- `/` : accueil ; `/dashboard` : aperçu vendeur ; `/dashboard/products` : formulaire produit ; `/login` : connexion en préversion ; `/api/health` : état du service.

## 4. Avant la mise en production commerciale
La version actuelle ne persiste pas les comptes ou produits et n'encaisse aucun paiement. Il faut connecter une base de données, l'authentification, le stockage privé, les prestataires Mobile Money/cartes, les webhooks signés, le registre financier, remboursements, retraits, emails et administration. Le dossier Laravel est un socle séparé : il n'est pas hébergé par le déploiement frontend Vercel.

Ne jamais committer de fichier `.env`, clé privée ou secret de prestataire dans GitHub. Les variables `NEXT_PUBLIC_*` sont publiques côté navigateur.

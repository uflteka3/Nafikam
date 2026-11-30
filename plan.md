# Plan — Nafikam, plateforme de vente numérique

## Objectif

Faire évoluer la préversion Nafikam vers une plateforme exploitable de vente de produits numériques pour les marchés d’Afrique francophone, en s’inspirant des capacités publiquement décrites par Maketou et Chariow sans reproduire leur code, leur identité visuelle ou leurs contenus. Le site actuel est une application Next.js avec des écrans de démonstration. Le dépôt contient aussi un début de schéma Laravel ; aucune table Supabase n’a pu être confirmée pendant l’inspection. Toute évolution de données sera livrée sous forme de migration documentée et ne sera pas appliquée à la base de production sans validation distincte.

## Étendue fonctionnelle visée

Le périmètre complet comprend : comptes vendeurs et boutique personnalisable ; fiches et pages de vente pour fichiers, formations, licences, bundles, coaching et services ; espace client et livraison numérique ; commandes, clients et export ; coupons, liens de campagne, pixels/analyses, widgets d’avis, affiliation et récompenses ; statistiques, revenus et demandes de retrait ; automatisations et intégrations ; gestion d’équipe, apparence, SEO, domaine, notifications, assistant de rédaction et outils d’administration.

## Découpage de réalisation

### Étape 1 — Socle transactionnel

- Remplacer les écrans vendeurs et l’inscription fictifs par une application connectée à Supabase Auth, avec sessions côté serveur et contrôle d’accès vendeur.
- Définir les tables versionnées et les politiques Row Level Security pour profils, boutiques, produits, catégories, commandes, lignes de commande, clients, paiements et fichiers privés.
- Construire les parcours de création, édition, brouillon/publication et aperçu d’un produit, pour les types de produits que le schéma peut représenter sans prétendre assurer leur traitement spécialisé.
- Relier le tableau de bord, les commandes, les clients et la page publique de boutique aux données du vendeur connecté.
- Préparer une interface de paiement avec adaptateur, mais ne pas simuler un paiement réel ni appeler un fournisseur avant que le prestataire et ses identifiants soient définis.

### Étape 2 — Croissance et fidélisation

- Ajouter les codes de réduction, liens de campagne et attribution des ventes.
- Mettre en place l’affiliation avec liens et calcul de commissions, sans paiements de commissions automatiques au départ.
- Ajouter avis et évaluations après achat, et statistiques calculées à partir des commandes réelles.
- Ajouter badges de progression et vues exportables.

### Étape 3 — Automatisation et opérations avancées

- Ajouter événements/webhooks et règles d’automatisation, intégrations externes, actions groupées, pixels publicitaires et notifications.
- Ajouter membres et permissions d’équipe, transfert de boutique, demandes de retrait, réglages de domaine, thèmes avancés et outils d’administration.
- Ajouter les fonctions d’assistance IA seulement avec une configuration sûre du service et une option de relecture humaine.

Les retraits, paiements réels, intégrations externes, domaines personnalisés, emails transactionnels et transferts de propriété nécessitent des fournisseurs, secrets et règles opérationnelles absents du dépôt. Ces capacités resteront explicites comme « à configurer » et ne seront pas présentées comme opérationnelles avant leur branchement.

## Décisions d’architecture

- Réutiliser Next.js 15 et les dépendances Supabase déjà présentes (`@supabase/ssr`, `@supabase/supabase-js`).
- Garder les clés privilégiées uniquement côté serveur ; ne jamais les exposer dans `NEXT_PUBLIC_*` ou dans le navigateur.
- Créer une migration SQL Supabase versionnée, avec contraintes, indexes et RLS ; ne pas modifier les données distantes lors des essais.
- Définir des modules/types partagés pour les produits, prix, états de commande et rôles, plutôt que des données de démonstration isolées par écran.
- Tant que l’URL/clé publique Supabase et le schéma distant ne sont pas vérifiés, les routes de données doivent échouer de manière sûre et expliquer la configuration requise.

## Structure du projet

- `apps/web/src/app/` : routes marketing, authentification, boutique publique, espace vendeur, commandes et API Next.js.
- `apps/web/src/components/` : navigation, composants de formulaire, tableaux et éléments partagés de l’espace vendeur.
- `apps/web/src/lib/supabase/` : clients Supabase navigateur/serveur, accès aux données et contrôles d’autorisation.
- `apps/web/src/types/` : modèles TypeScript et validations d’entrée.
- `supabase/migrations/` : évolutions SQL versionnées et politiques RLS à appliquer seulement après revue.
- `docs/` : décisions d’intégration, variables de déploiement et documentation des capacités fournisseurs.

## Direction visuelle

- Trois pistes possibles : éditoriale afro-contemporaine 0,06 ; fintech minimaliste et lumineuse 0,04 ; néo-artisanale texturée 0,03.
- Choix : fintech éditoriale francophone, cohérente avec le violet et la menthe déjà présents dans Nafikam, mais plus lisible et plus dense pour un tableau de bord vendeur.
- Principes : clarté des revenus et statuts ; confiance au checkout ; densité utile sans surcharge ; mobile d’abord pour les vendeurs.
- Couleurs : violet profond pour les actions et la marque, vert menthe pour les confirmations, neutres chauds pour conserver une lecture reposante.
- Mise en page : navigation latérale sur ordinateur, barre de navigation compacte sur mobile ; tableaux adaptatifs et panneaux de détail au lieu de grandes cartes décoratives.
- Motifs : prix en devise localisée, badges d’état contrastés, micro-illustrations abstraites en lignes et points.
- Interactions : retours immédiats, sauvegarde explicite, confirmations pour les actions destructrices et états chargement/vide/erreur distincts.
- Animation : transitions discrètes de 150–220 ms ; aucune animation nécessaire pour comprendre une action.
- Typographie : Manrope pour les titres et chiffres ; DM Sans pour le corps, avec tailles adaptées au mobile.
- Essence de marque : l’outil francophone simple qui aide les créateurs à vendre, livrer et suivre leurs ressources numériques ; personnalité claire, ambitieuse, rassurante.
- Voix : directe, concrète, encourageante. Exemples : « Votre boutique, prête à recevoir sa première vente. » et « Le paiement est confirmé ; votre client peut accéder à son achat. »
- Logo : conserver le mot-symbole Nafikam et le repère étoilé existants, en évitant d’imiter les marques de référence.
- Couleur signature : violet Nafikam `#6c4cf1`.

## Sources examinées

- Site officiel Maketou : https://www.maketou.com/ — commission annoncée, marketplace PLR, calculateur de revenus et trophées.
- Fonctionnalités officielles Chariow : https://chariow.com/fr/features — types d’outils, automatisations, marketing, équipe, boutique, avis et espace client.
- Dépôt Nafikam : https://github.com/uflteka3/Nafikam — Next.js, pages de démonstration et migration initiale Laravel.

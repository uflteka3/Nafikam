# TODO Nafikam — étape 1 approuvée

> Les critères cochés sont implémentés localement et compilés. L’utilisation réelle reste conditionnée aux variables publiques Supabase et à l’application manuelle de la migration; la base partagée n’a pas été modifiée.

## Authentification vendeur Supabase
- [x] Remplacer l’inscription et la connexion de démonstration par des formulaires liés à Supabase Auth.
- [x] Créer et fermer une session vendeur côté serveur; protéger l’espace vendeur; afficher des erreurs et états de configuration compréhensibles.
- [x] Ne jamais envoyer une clé privilégiée au navigateur et documenter les variables publiques attendues pour le déploiement.

## Schéma Supabase et sécurité des données
- [x] Ajouter une migration SQL versionnée pour profils, boutiques, produits, commandes, lignes de commande, clients, paiements, événements de paiement normalisés et fichiers de produit, avec contraintes, indexes et politiques RLS.
- [x] Fournir la migration pour revue sans exécution automatique sur la base partagée.
- [x] Définir des politiques afin que les vendeurs ne lisent ou modifient que leurs données; le catalogue public n’expose que les produits et boutiques publiés via des vues limitées.

## Gestion réelle du catalogue
- [x] Lister, rechercher et filtrer les produits du vendeur connecté depuis Supabase, avec état vide explicite, pagination et compteurs exacts.
- [x] Créer un produit numérique avec validation des champs et choix du statut brouillon ou publié.
- [x] Prendre en charge les types fichier numérique, formation, licence, bundle, coaching et service dans le modèle de données.

## Boutique publique et paramètres vendeur
- [x] Permettre au vendeur de modifier le nom, le slug, la description et le statut de sa boutique.
- [x] Afficher une page publique par slug avec uniquement les produits publiés et un état vide compréhensible.
- [x] Adapter les pages de boutique et interfaces principales aux écrans mobiles.

## Tableau de bord, commandes et clients
- [x] Remplacer les chiffres du tableau de bord par des agrégats réels calculés côté base et des commandes réelles.
- [x] Afficher commandes et clients du vendeur avec compteurs exacts et listes paginées, sans exposer les enregistrements d’autres boutiques.
- [x] Tant qu’un fournisseur de paiement n’est pas choisi et configuré, ne pas simuler un paiement, marquer une commande comme payée via l’application ni proposer un retrait réel.

## Références et documentation
- [x] Ajouter un manifeste cohérent avec les 11 routes de pages disponibles.
- [x] Mettre à jour README et exemple d’environnement avec la configuration, la migration et les limites actuelles.
- [x] Vérifier TypeScript, le build Next.js, le diff, et les réponses HTTP de l’accueil, des assets et du manifeste de routes.

## À faire avant l’activation réelle
- [ ] Configurer `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` avec les valeurs publiques appropriées pour l’environnement.
- [ ] Relire puis appliquer explicitement la migration dans Supabase; tester ensuite Auth, catalogue, boutique et agrégats avec le schéma actif.
- [ ] Choisir/configurer un fournisseur de paiement et ses webhooks avant d’activer checkout, livraison payante ou retraits.

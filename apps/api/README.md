# NAFIKAM API

Socle Laravel 11. Pour initialiser complètement l'application :

```bash
composer create-project laravel/laravel .
```

Puis remplacer/ajouter les fichiers de ce dossier, configurer `.env`, puis :

```bash
php artisan migrate
php artisan serve
```

Route de contrôle : `GET /api/health`.

La migration suppose que la migration Laravel standard `users` a déjà été exécutée.

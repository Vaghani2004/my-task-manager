#!/usr/bin/env bash
set -e

php artisan config:clear
php artisan route:clear
php artisan migrate --force
php artisan config:cache
php artisan route:cache

exec apache2-foreground

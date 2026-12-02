#!/usr/bin/env bash
# Prueba las migraciones en un PostgreSQL desechable: crea la base, imita lo que trae
# Supabase, aplica las migraciones en orden y corre las pruebas de seguridad.
# Uso: DB_URL=postgres://usuario@localhost/postgres supabase/pruebas/correr.sh
set -euo pipefail
cd "$(dirname "$0")/.."
DB_URL="${DB_URL:-postgres://postgres@localhost/postgres}"
psql "$DB_URL" -q -c "drop database if exists muestre_pruebas" -c "create database muestre_pruebas"
PRUEBA="${DB_URL%/*}/muestre_pruebas"
psql "$PRUEBA" -q -v ON_ERROR_STOP=1 -f pruebas/entorno_supabase.sql
for f in migrations/*.sql; do psql "$PRUEBA" -q -v ON_ERROR_STOP=1 -f "$f"; done
psql "$PRUEBA" -q -v ON_ERROR_STOP=1 -f pruebas/permisos_y_rls.sql
# Segunda pasada: como si Supabase diera todos los permisos de tabla; RLS debe bastar.
psql "$DB_URL" -q -c "drop database muestre_pruebas" -c "create database muestre_pruebas"
psql "$PRUEBA" -q -v ON_ERROR_STOP=1 -f pruebas/entorno_supabase.sql
for f in migrations/*.sql; do psql "$PRUEBA" -q -v ON_ERROR_STOP=1 -f "$f"; done
psql "$PRUEBA" -q -v ON_ERROR_STOP=1 -v todos=1 -f pruebas/permisos_y_rls.sql
echo "Todas las pruebas pasaron, con permisos mínimos y con todos los permisos."

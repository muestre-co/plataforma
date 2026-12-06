# Muestre

Plataforma de Muestre: el directorio de negocios de Pereira, los perfiles públicos y, más adelante, el panel de clientes y Tejido.

**Tecnología:** Next.js con TypeScript, Vercel (servidor), Supabase (base de datos, inicio de sesión y fotos), Resend (correos), Cloudflare (DNS) y Sentry (errores). Detalle en la pestaña "Arquitectura técnica" del plan.

## Reglas que el código respeta

- Todo lo público se arma en el servidor: los rastreadores de IA no ejecutan JavaScript.
- Cada perfil lleva datos estructurados (schema.org en JSON-LD) que coinciden con lo que se ve.
- Un perfil solo se publica con autorización firmada del dueño, y solo entra al índice si está completo. Los perfiles de ejemplo nunca se indexan.
- Estrellas solo con reseñas dejadas en Muestre.
- Colores y letras del sistema de marca: ámbar solo para botones, con texto oscuro.

## Comandos

```bash
npm install          # instalar
npm run dev          # ver el sitio en http://localhost:3000
npm run build        # construir
npm run revisar:seo  # después de build: revisa HTML, JSON-LD, robots y sitemap
```

## Páginas públicas

- `/` inicio: propuesta, seis sectores, Tejido, cómo funciona, planes, programa de fundadoras, lo que Muestre nunca hace, formulario de diagnóstico y preguntas frecuentes.
- `/sectores/{sector}`: una página por sector (decisión 69: varios sectores desde el inicio). El contenido está en `src/lib/sectores.ts`.
- `/planes`: precios con IVA incluido, tomados de `src/lib/planes.ts`.
- `/tejido`: qué es la red, quién le compra a quién, etapas y reglas.

El formulario de diagnóstico guarda en la tabla `solicitudes_diagnostico` de Supabase solo si existen `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`. Sin ellas responde que todavía no se reciben solicitudes y no guarda nada. Antes de activarlo hay que enlazar la política de datos que entreguen los abogados.

## Base de datos

Las tablas viven en `supabase/migrations/`. Siguen las decisiones de arquitectura del 2 de diciembre de 2026:

- **Cada negocio ve solo lo suyo.** Seguridad por fila (RLS) en todas las tablas. Un dueño lee y edita su perfil, pero no puede ponerse el sello Verificado, autorizarse, cambiar su plan ni crear o borrar negocios: eso lo hace el servidor.
- **Una sola tabla de eventos** (`eventos`) para el tablero y el informe mensual, sin datos personales. La vista `eventos_por_mes` resume por mes y respeta la seguridad por fila.
- **Cola de trabajos** (`trabajos`) con reintentos y espera creciente. Tras 5 fallos queda `fallido` para revisión.
- **Webhooks una sola vez** (`webhooks_recibidos`). La firma se valida en el código antes de guardar.
- **Tope de gasto de Claude** (`uso_ia`, `limites_ia`, `puede_usar_ia`): USD 150 al mes en total y USD 3 por negocio, ajustables.

Para probar las migraciones en local: `DB_URL=postgres://usuario@localhost/postgres supabase/pruebas/correr.sh`. El flujo de GitHub las corre en cada cambio.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Dirección pública del sitio (por defecto https://muestre.com.co) |
| `INDEXNOW_KEY` | Clave para avisar a Bing de cada perfil nuevo o cambiado |

Las claves se guardan en Vercel, nunca en el código.

## Probar el ingreso en su computador

1. `npm install`
2. Copie `.env.example` como `.env.local` y pegue la llave pública (`sb_publishable_...`) del proyecto muestre-pruebas.
3. En Supabase → Authentication → URL Configuration, agregue `http://localhost:3000/**` en Redirect URLs.
4. En Supabase → Authentication → Emails, ponga `{{ .Token }}` en las plantillas "Magic link" y "Confirm signup".
5. `npm run dev` y abra http://localhost:3000/entrar
6. Para aprobar un reclamo de prueba: en el editor SQL, `select id, nombre_negocio from reclamos where estado = 'pendiente';` y luego `select aprobar_reclamo(<id>);`

La llave secreta nunca va en `.env.local` ni en GitHub: solo en Vercel.

## Publicar en Cloudflare (plan gratis)

El sitio corre en Cloudflare Workers con el adaptador OpenNext (`open-next.config.ts`, `wrangler.jsonc`).

- Probar como en Cloudflare: `npm run cf:preview`
- Cloudflare construye solo desde GitHub (Workers Builds): comando de construcción `npx opennextjs-cloudflare build`, comando de despliegue `npx opennextjs-cloudflare deploy`.
- Variables de construcción en Cloudflare: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `NEXT_PUBLIC_SITE_URL` (la dirección .workers.dev mientras no haya dominio).
- La llave secreta `SUPABASE_SERVICE_ROLE_KEY` va como secreto del Worker, nunca en el repositorio.
- El proxy de Next 16 corre en Node.js; en Cloudflare ese soporte es experimental de OpenNext: probar /entrar y /panel después de cada actualización de Next o del adaptador.

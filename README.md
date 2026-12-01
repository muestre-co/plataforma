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

## Variables de entorno

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Dirección pública del sitio (por defecto https://muestre.com.co) |
| `INDEXNOW_KEY` | Clave para avisar a Bing de cada perfil nuevo o cambiado |

Las claves se guardan en Vercel, nunca en el código.

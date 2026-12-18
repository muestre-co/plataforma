# Correos de Muestre (Resend + Supabase Auth)

Hoy Supabase manda el código con su correo de prueba: llega en inglés y **solo a las cuentas del equipo del proyecto**. Ningún negocio de afuera puede entrar hasta conectar un SMTP propio.

## Lo que hace Liz (unos 15 minutos)
1. Crear la cuenta en resend.com con lizdeangel2@gmail.com (plan gratis: 3.000 correos al mes, 100 al día).
2. En Resend > Domains, agregar `muestre.com` (región: São Paulo si la ofrece; si no, la que esté por defecto).
3. Resend muestra 3 o 4 registros DNS (MX, TXT de SPF, TXT de DKIM y opcional DMARC). Claude los puede poner en Cloudflare con su permiso, o Liz los copia en Cloudflare > muestre.com > DNS. Después, "Verify".
4. En Resend > API Keys, crear una llave **solo de envío** ("Sending access", dominio muestre.com). **Esa llave la pega Liz**; Claude no la ve.
5. En Supabase > Authentication > Emails > SMTP Settings, activar "Custom SMTP":
   - Sender email: `hola@muestre.com` · Sender name: `Muestre`
   - Host: `smtp.resend.com` · Port: `465` · Username: `resend` · Password: la llave del paso 4.
6. En Supabase > Authentication > Emails > Templates, en **Magic Link** y en **Confirm signup**: asunto `Su código para entrar a Muestre: {{ .Token }}` y el cuerpo de `codigo-de-acceso.html`.
7. En Authentication > Rate Limits, subir "emails per hour" a 60 (con Resend ya no aplica el tope de 2 por hora).
8. Probar: entrar a muestre.com/entrar con un correo que no sea del equipo.

Hacer lo mismo en el proyecto de producción cuando exista.

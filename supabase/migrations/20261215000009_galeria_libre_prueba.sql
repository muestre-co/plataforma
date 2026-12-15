-- Fotos libres de Unsplash solo para los negocios DE PRUEBA (para mostrar cómo se ve la
-- galería). Un negocio real solo muestra fotos propias, subidas a su carpeta: una foto de
-- banco presentada como "sus trabajos" engañaría al cliente.
-- Cada foto de Unsplash guarda a su autor para darle el crédito en la página.

create or replace function public.galeria_valida(p_negocio uuid, p_galeria jsonb, p_prueba boolean)
returns boolean
language sql immutable as $$
  select coalesce(bool_and(
           jsonb_typeof(f) = 'object'
           and length(coalesce(f ->> 'texto', '')) <= 120
           and (
             coalesce((f ->> 'ruta') ~ ('^' || p_negocio::text || '/[A-Za-z0-9_-]{6,64}\.(webp|jpg|jpeg|png)$'), false)
             or (coalesce(p_prueba, false)
                 and coalesce((f ->> 'url') ~ '^https://images\.unsplash\.com/photo-[0-9a-f-]{10,60}$', false)
                 and coalesce((f ->> 'usuario') ~ '^[A-Za-z0-9_]{1,60}$', false))
           )), true)
  from jsonb_array_elements(p_galeria) f;
$$;

alter table public.negocios drop constraint negocios_galeria_propia;
alter table public.negocios add constraint negocios_galeria_propia check (public.galeria_valida(id, galeria, prueba));
drop function public.galeria_valida(uuid, jsonb);

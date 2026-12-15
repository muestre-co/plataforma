-- Registro y reclamo automáticos: sin llamada del equipo.
-- Quien entra con su correo (código de un solo uso), llena los datos y firma la autorización
-- (regla 1) queda como dueño de inmediato. La firma queda guardada en el reclamo.
-- Frenos que reemplazan la llamada:
--   - Un negocio que ya tiene dueño en Muestre no se puede reclamar: el dueño invita.
--   - Los negocios de prueba y de muestra no se reclaman.
--   - Máximo 5 registros por persona cada 24 horas.

create or replace function public.pedir_reclamo(
  p_negocio_id     uuid,
  p_nombre_negocio text,
  p_sector         text,
  p_nit            text,
  p_municipio      text,
  p_direccion      text,
  p_telefono       text,
  p_relacion       text,
  p_texto_autorizacion text,
  p_autorizo       boolean
) returns bigint
language plpgsql security definer set search_path = public as $$
declare
  v_usuario uuid := auth.uid();
  v_correo text := coalesce(
    nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email',
    nullif(current_setting('request.jwt.claim.email', true), ''));
  v_neg public.negocios;
  v_id bigint;
begin
  if v_usuario is null then
    raise exception 'Hay que iniciar sesión' using errcode = '42501';
  end if;
  if not coalesce(p_autorizo, false) then
    raise exception 'Falta la autorización' using errcode = '23514';
  end if;
  if (select count(*) from public.reclamos
       where usuario_id = v_usuario and creado > now() - interval '24 hours') >= 5 then
    raise exception 'Demasiados registros hoy' using errcode = '54000';
  end if;

  if p_negocio_id is not null then
    if public.es_miembro(p_negocio_id) then
      raise exception 'Ya administra este negocio' using errcode = '23505';
    end if;
    select * into v_neg from public.negocios where id = p_negocio_id;
    if not found or v_neg.retirado or v_neg.prueba or v_neg.demo then
      raise exception 'Este negocio no se puede reclamar' using errcode = '42501';
    end if;
    if exists (select 1 from public.miembros where negocio_id = p_negocio_id and rol = 'dueno') then
      raise exception 'Este negocio ya tiene dueño en Muestre' using errcode = '55006';
    end if;
  end if;

  insert into public.reclamos (usuario_id, correo, negocio_id, nombre_negocio, sector, nit, municipio,
                               direccion, telefono, relacion, texto_autorizacion, autorizo)
  values (v_usuario, lower(v_correo), p_negocio_id, trim(p_nombre_negocio), p_sector, nullif(trim(p_nit), ''),
          coalesce(nullif(trim(p_municipio), ''), 'Pereira'), nullif(trim(p_direccion), ''),
          p_telefono, p_relacion, p_texto_autorizacion, true)
  returning id into v_id;

  -- Aprobación automática: crea el negocio (si es nuevo) y vuelve dueña a la persona.
  perform public.aprobar_reclamo(v_id);
  return v_id;
end;
$$;

-- La aprobación con llamada del equipo deja de existir.
drop function if exists public.equipo_aprobar_reclamo(bigint, boolean);
drop function if exists public.equipo_rechazar_reclamo(bigint, text);

-- Lo que quedó esperando la llamada se aprueba ya, salvo que choque con un dueño existente.
do $$
declare r record;
begin
  for r in select rc.id from public.reclamos rc
            where rc.estado = 'pendiente'
              and (rc.negocio_id is null
                   or not exists (select 1 from public.miembros m
                                   where m.negocio_id = rc.negocio_id and m.rol = 'dueno'))
            order by rc.creado
  loop
    perform public.aprobar_reclamo(r.id);
  end loop;
end $$;

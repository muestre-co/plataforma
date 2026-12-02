-- Solicitudes del diagnóstico gratis que llegan desde el sitio público.
-- Solo el servidor escribe y lee (RLS sin políticas). Los datos personales se guardan
-- con la autorización expresa de quien llena el formulario (Ley 1581).

create table public.solicitudes_diagnostico (
  id          bigint generated always as identity primary key,
  negocio     text not null check (length(negocio) between 2 and 120),
  sector      text not null,
  contacto    text not null check (length(contacto) between 2 and 80),
  whatsapp    text not null check (whatsapp ~ '^\+57[0-9]{10}$'),
  municipio   text,
  autorizo    boolean not null check (autorizo),
  -- Qué decía el aviso que la persona aceptó, por si hay que demostrarlo.
  texto_autorizacion text not null,
  estado      text not null default 'nueva' check (estado in ('nueva', 'contactada', 'hecha', 'descartada')),
  creado      timestamptz not null default now()
);

create index solicitudes_estado_idx on public.solicitudes_diagnostico (estado, creado desc);

alter table public.solicitudes_diagnostico enable row level security;

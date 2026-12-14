create table if not exists newsletter_envois (
  id uuid primary key default gen_random_uuid(),
  dimanche date not null unique,
  vitrines uuid[] not null default '{}',
  sujet text not null default 'Les bons plans LocaDirect de la semaine',
  intro text,
  statut text not null default 'brouillon',
  envoye_le timestamptz,
  nb_envois integer,
  created_at timestamptz not null default now()
);
alter table newsletter_envois enable row level security;
alter table newsletter add column if not exists email_bienvenue text;

alter table newsletter add column if not exists jeton text;
alter table newsletter add column if not exists ville text;
alter table newsletter add column if not exists source text;
alter table newsletter add column if not exists confirme boolean not null default false;
alter table newsletter add column if not exists confirme_le timestamptz;
alter table newsletter add column if not exists desinscrit_le timestamptz;
create unique index if not exists newsletter_jeton on newsletter (jeton);
create unique index if not exists newsletter_email_unique on newsletter (email);

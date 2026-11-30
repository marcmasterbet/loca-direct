-- Badge « Annonce publiée par un professionnel » (conciergerie, agence, entreprise)
alter table vitrines add column if not exists est_professionnel boolean not null default false;

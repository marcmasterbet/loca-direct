alter table vitrines add column if not exists prix_a_partir boolean not null default false;
alter table vitrines add column if not exists personnes_incluses integer;
alter table vitrines add column if not exists prix_personne_sup numeric;
alter table vitrines add column if not exists frais_menage numeric;

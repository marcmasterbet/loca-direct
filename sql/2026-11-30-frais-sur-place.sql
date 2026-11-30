-- Montant à payer sur place (taxe de séjour, frais…), en plus du prix de la nuit
alter table vitrines add column if not exists frais_sur_place numeric;
alter table vitrines add column if not exists frais_sur_place_unite text;

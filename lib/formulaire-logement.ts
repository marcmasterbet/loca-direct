/** Données du formulaire d'annonce, partagées entre le serveur et le formulaire */

export type DonneesLogement = {
  titre: string
  numero_enregistrement: string
  type_logement: string
  pays: string
  region: string
  ville: string
  code_postal: string
  quartier: string
  surface: string
  nb_pieces: string
  nb_chambres: string
  capacite: string
  etage: string
  description_courte: string
  description_longue: string
  prix_nuit: string
  prix_semaine: string
  prix_mois: string
  caution: string
  charges_incluses: boolean
  taxe_sejour: boolean
  menage_inclus: boolean
  disponible_du: string
  type_location: string
  duree_min: string
  equipements: string[]
  photos: string[]
  video_url: string
  visite_3d_url: string
  est_professionnel: boolean
  masquer_telephone: boolean
  frais_sur_place: string
  prix_a_partir: boolean
  /** Case du formulaire seulement : enregistrée comme prix_nuit = 0 (« Prix : me contacter ») */
  sans_prix: boolean
  personnes_incluses: string
  prix_personne_sup: string
  frais_menage: string
  bon_plan_debut: string
  bon_plan_fin: string
  bon_plan_prix: string
  bon_plan_texte: string
  chiens_nombre: string
  chiens_taille: string
  chiens_supplement: string
  chiens_supplement_unite: 'sejour' | 'nuit'
  chiens_jardin_clos: boolean
  chiens_conditions: string
  frais_sur_place_unite: 'nuit' | 'personne'
  whatsapp: string
  site_web: string
  regles: string
  animaux: string
  fumeurs: string
  fetes: string
  enfants: string
  heure_arrivee: string
  heure_depart: string
}

export const LOGEMENT_VIDE: DonneesLogement = {
  titre: '',
  numero_enregistrement: '',
  type_logement: 'Appartement',
  pays: 'France',
  region: '',
  ville: '',
  code_postal: '',
  quartier: '',
  surface: '',
  nb_pieces: '',
  nb_chambres: '',
  capacite: '',
  etage: '',
  description_courte: '',
  description_longue: '',
  prix_nuit: '',
  prix_semaine: '',
  prix_mois: '',
  caution: '',
  charges_incluses: false,
  taxe_sejour: false,
  menage_inclus: false,
  disponible_du: '',
  type_location: 'Courte durée',
  duree_min: '1 nuit',
  equipements: [],
  photos: [],
  video_url: '',
  visite_3d_url: '',
  est_professionnel: false,
  masquer_telephone: false,
  frais_sur_place: '',
  prix_a_partir: false,
  sans_prix: false,
  personnes_incluses: '',
  prix_personne_sup: '',
  frais_menage: '',
  bon_plan_debut: '',
  bon_plan_fin: '',
  bon_plan_prix: '',
  bon_plan_texte: '',
  chiens_nombre: '',
  chiens_taille: '',
  chiens_supplement: '',
  chiens_supplement_unite: 'sejour',
  chiens_jardin_clos: false,
  chiens_conditions: '',
  frais_sur_place_unite: 'personne',
  whatsapp: '',
  site_web: '',
  regles: '',
  animaux: 'Non',
  fumeurs: 'Non',
  fetes: 'Non',
  enfants: 'Oui',
  heure_arrivee: '',
  heure_depart: '',
}

const texte = (v: unknown) => (v === null || v === undefined ? '' : String(v))

/** Transforme une annonce lue en base en données du formulaire (rien n'est perdu) */
export function depuisVitrine(v: Record<string, unknown>): DonneesLogement {
  const r = (typeof v.regles === 'object' && v.regles !== null ? v.regles : {}) as Record<string, unknown>
  return {
    ...LOGEMENT_VIDE,
    titre: texte(v.titre),
    numero_enregistrement: texte(v.numero_enregistrement),
    type_logement: texte(v.type_logement) || 'Appartement',
    pays: texte(v.pays) || 'France',
    region: texte(v.region),
    ville: texte(v.ville),
    code_postal: texte(v.code_postal),
    quartier: texte(v.quartier),
    surface: texte(v.surface),
    nb_pieces: texte(v.nb_pieces),
    nb_chambres: texte(v.nb_chambres),
    capacite: texte(v.capacite),
    etage: texte(v.etage),
    description_courte: texte(v.description_courte),
    description_longue: texte(v.description_longue),
    // Seules les annonces enregistrées à 0 € avec la case cochent la case ; les autres restent telles quelles
    prix_nuit: v.prix_nuit !== null && v.prix_nuit !== undefined && Number(v.prix_nuit) === 0 ? '' : texte(v.prix_nuit),
    sans_prix: v.prix_nuit !== null && v.prix_nuit !== undefined && Number(v.prix_nuit) === 0,
    prix_semaine: texte(v.prix_semaine),
    prix_mois: texte(v.prix_mois),
    caution: texte(v.caution),
    charges_incluses: !!v.charges_incluses,
    taxe_sejour: !!v.taxe_sejour,
    menage_inclus: !!v.menage_inclus,
    disponible_du: texte(v.disponible_du).slice(0, 10),
    type_location: texte(v.type_location) || 'Courte durée',
    duree_min: texte(v.duree_min) || '1 nuit',
    equipements: Array.isArray(v.equipements) ? (v.equipements as string[]) : [],
    photos: Array.isArray(v.photos) ? (v.photos as string[]) : [],
    video_url: texte(v.video_url),
    visite_3d_url: texte(v.visite_3d_url),
    est_professionnel: !!v.est_professionnel,
    masquer_telephone: !!v.masquer_telephone,
    frais_sur_place: v.frais_sur_place ? String(v.frais_sur_place) : '',
    prix_a_partir: !!v.prix_a_partir,
    personnes_incluses: v.personnes_incluses ? String(v.personnes_incluses) : '',
    prix_personne_sup: v.prix_personne_sup ? String(v.prix_personne_sup) : '',
    frais_menage: v.frais_menage ? String(v.frais_menage) : '',
    bon_plan_debut: texte(v.bon_plan_debut).slice(0, 10),
    bon_plan_fin: texte(v.bon_plan_fin).slice(0, 10),
    bon_plan_prix: v.bon_plan_prix ? String(v.bon_plan_prix) : '',
    bon_plan_texte: texte(v.bon_plan_texte),
    chiens_nombre: v.chiens_nombre ? String(v.chiens_nombre) : '',
    chiens_taille: texte(v.chiens_taille),
    chiens_supplement: v.chiens_supplement ? String(v.chiens_supplement) : '',
    chiens_supplement_unite: v.chiens_supplement_unite === 'nuit' ? 'nuit' : 'sejour',
    chiens_jardin_clos: !!v.chiens_jardin_clos,
    chiens_conditions: texte(v.chiens_conditions),
    frais_sur_place_unite: v.frais_sur_place_unite === 'nuit' ? 'nuit' : 'personne',
    whatsapp: texte(v.whatsapp),
    site_web: texte(v.site_web),
    regles: texte(r.texte),
    animaux: texte(r.animaux) || 'Non',
    fumeurs: texte(r.fumeurs) || 'Non',
    fetes: texte(r.fetes) || 'Non',
    enfants: texte(r.enfants) || 'Oui',
    heure_arrivee: texte(r.heure_arrivee),
    heure_depart: texte(r.heure_depart),
  }
}


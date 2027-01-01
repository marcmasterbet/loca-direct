import { lireVideo, lireVisite3d } from './medias'

/** Champs vidéo / visite 3D à enregistrer, seulement s'ils sont envoyés par le formulaire */
export function champsMedias(data: Record<string, unknown>): Record<string, string | number | boolean | null> {
  const out: Record<string, string | number | boolean | null> = {}
  // Montant à payer sur place (taxe de séjour, frais…), par nuit ou par personne et par nuit
  // Détail du prix : « à partir de », voyageurs inclus, voyageur en plus, ménage par séjour
  const montant = (v: unknown) => {
    const n = Number(String(v ?? '').replace(',', '.'))
    return n > 0 && n < 10000 ? Math.round(n * 100) / 100 : null
  }
  if (typeof data.prix_a_partir === 'boolean') out.prix_a_partir = data.prix_a_partir
  if ('personnes_incluses' in data) {
    const n = parseInt(String(data.personnes_incluses ?? ''), 10)
    out.personnes_incluses = n > 0 && n < 100 ? n : null
  }
  if ('prix_personne_sup' in data) out.prix_personne_sup = montant(data.prix_personne_sup)
  if ('frais_menage' in data) out.frais_menage = montant(data.frais_menage)
  if ('frais_sur_place' in data) {
    const n = Number(String(data.frais_sur_place ?? '').replace(',', '.'))
    out.frais_sur_place = n > 0 && n < 1000 ? Math.round(n * 100) / 100 : null
    out.frais_sur_place_unite = data.frais_sur_place_unite === 'nuit' ? 'nuit' : 'personne'
  }
  // Déclaration « je publie en tant que professionnel » : l'annonceur peut l'activer,
  // seul l'administrateur peut la retirer (depuis le panneau d'administration)
  // Bon plan daté : gardé seulement s'il est complet, cohérent et moins cher que le prix normal
  if ('bon_plan_debut' in data || 'bon_plan_fin' in data || 'bon_plan_prix' in data) {
    const debut = /^\d{4}-\d{2}-\d{2}$/.test(String(data.bon_plan_debut ?? '')) ? String(data.bon_plan_debut) : null
    const fin = /^\d{4}-\d{2}-\d{2}$/.test(String(data.bon_plan_fin ?? '')) ? String(data.bon_plan_fin) : null
    const prix = montant(data.bon_plan_prix)
    const normal = Number(String(data.prix_nuit ?? '').replace(',', '.'))
    const valide = debut && fin && prix && fin >= debut && (!(normal >= 10) || prix < normal)
    out.bon_plan_debut = valide ? debut : null
    out.bon_plan_fin = valide ? fin : null
    out.bon_plan_prix = valide ? prix : null
    out.bon_plan_texte = valide ? String(data.bon_plan_texte ?? '').trim().slice(0, 80) || null : null
  }
  // Accueil des chiens : informations données par le propriétaire
  if ('chiens_nombre' in data) {
    const n = parseInt(String(data.chiens_nombre ?? ''), 10)
    out.chiens_nombre = n > 0 && n < 10 ? n : null
  }
  if ('chiens_taille' in data) out.chiens_taille = ['petits', 'tous', 'grands'].includes(String(data.chiens_taille)) ? String(data.chiens_taille) : null
  if ('chiens_supplement' in data) {
    out.chiens_supplement = montant(data.chiens_supplement)
    out.chiens_supplement_unite = data.chiens_supplement_unite === 'nuit' ? 'nuit' : 'sejour'
  }
  if (typeof data.chiens_jardin_clos === 'boolean') out.chiens_jardin_clos = data.chiens_jardin_clos
  if ('chiens_conditions' in data) out.chiens_conditions = String(data.chiens_conditions ?? '').trim().slice(0, 200) || null
  if (data.est_professionnel === true) out.est_professionnel = true
  // Numéro jamais affiché : contact uniquement par message WhatsApp
  if (typeof data.masquer_telephone === 'boolean') out.masquer_telephone = data.masquer_telephone
  if ('video_url' in data) out.video_url = lireVideo(String(data.video_url || '')) ? String(data.video_url).trim() : null
  if ('visite_3d_url' in data) out.visite_3d_url = lireVisite3d(String(data.visite_3d_url || '')) ? String(data.visite_3d_url).trim() : null
  return out
}

/** Vrai si l'erreur Supabase signale une colonne absente (migration pas encore passée) */
export function colonneAbsente(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false
  return error.code === '42703' || error.code === 'PGRST204' || /column .* does not exist|Could not find the .* column/i.test(error.message || '')
}

/**
 * Enregistre en réessayant sans les colonnes optionnelles absentes de la base
 * (migration SQL pas encore passée) : on retire la colonne nommée dans l'erreur,
 * et en dernier recours toutes les colonnes optionnelles.
 */
export async function enregistrerAvecRepli<T>(
  envoyer: (valeurs: Record<string, unknown>) => PromiseLike<{ data: T | null; error: { code?: string; message?: string } | null }>,
  champs: Record<string, unknown>,
  optionnels: Record<string, unknown>
): Promise<{ data: T | null; error: { code?: string; message?: string } | null }> {
  const restants = { ...optionnels }
  let resultat = await envoyer({ ...champs, ...restants })
  for (let i = 0; i < 8 && colonneAbsente(resultat.error); i++) {
    const nom = Object.keys(restants).find(k => (resultat.error?.message || '').includes(k))
    if (!nom) return envoyer(champs)
    delete restants[nom]
    if (nom === 'frais_sur_place') delete restants.frais_sur_place_unite
    if (nom === 'chiens_supplement') delete restants.chiens_supplement_unite
    resultat = await envoyer({ ...champs, ...restants })
  }
  return resultat
}

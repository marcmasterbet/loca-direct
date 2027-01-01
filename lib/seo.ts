import { createClient } from '@supabase/supabase-js'

/**
 * Règles d'indexation Google (voir la stratégie SEO).
 * Une page ville ou région de logements n'est indexée qu'à partir de
 * MIN_ANNONCES_INDEX annonces ; en dessous elle reste visible pour les
 * visiteurs mais en « noindex, follow » et hors du sitemap.
 */
export const SITE_URL = 'https://www.loca-direct.fr'
export const MIN_ANNONCES_INDEX = 3
export const MIN_PRESTATAIRES_INDEX = 1

export const STATUTS_VISIBLES = ['active', 'deja_loue', 'bientot_dispo']

export const NOINDEX = { index: false, follow: true } as const

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

/** Nombre d'annonces visibles dans une région. */
export async function countVitrinesRegion(regionName: string): Promise<number> {
  const { count } = await supabase
    .from('vitrines')
    .select('id', { count: 'exact', head: true })
    .in('statut', STATUTS_VISIBLES)
    .eq('region', regionName)
  return count ?? 0
}

/** Nombre de prestataires actifs pour un métier dans une région. */
export async function countPrestatairesRegion(activite: string, regionName: string): Promise<number> {
  const { count } = await supabase
    .from('prestataires')
    .select('id', { count: 'exact', head: true })
    .eq('statut', 'active')
    .eq('activite', activite)
    .eq('region', regionName)
  return count ?? 0
}

/**
 * Titre pour Google : 60 caractères au plus, coupé proprement entre deux mots.
 * Le nom du site n'est ajouté que s'il reste la place (Google l'affiche déjà au-dessus).
 */
export function titreGoogle(texte: string, max = 60): string {
  const propre = texte.replace(/\s+/g, ' ').trim()
  const avecMarque = `${propre} | LocaDirect`
  if (avecMarque.length <= max) return avecMarque
  if (propre.length <= max) return propre
  const coupe = propre.slice(0, max + 1)
  const dernierEspace = coupe.lastIndexOf(' ')
  return sansPetitMotFinal(coupe.slice(0, dernierEspace > max / 2 ? dernierEspace : max))
}

const PETITS_MOTS = /\s+(à|a|au|aux|de|du|des|d'|la|le|les|l'|en|et|avec|pour|sur|un|une)$/i

function sansPetitMotFinal(t: string): string {
  let r = t.replace(/[\s,;:–-]+$/, '')
  while (PETITS_MOTS.test(r)) r = r.replace(PETITS_MOTS, '').replace(/[\s,;:–-]+$/, '')
  return r
}

/** Titre Google d'une annonce : le nom de la ville est toujours gardé en entier. */
const sansAccent = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

// Mots qui disent déjà ce qu'on loue : s'il y en a un, on ne touche pas au titre
const MOTS_LOGEMENT =
  /\b(appartement|appart|maison|gite|villa|chalet|mobil[- ]?home|mobile[- ]?home|studio|chambre|logement|location|duplex|loft|bungalow|cabane|roulotte|yourte|tiny|peniche|mas|bastide|longere|ferme|cottage|t[1-6]|f[1-6]|residence|pavillon|camping|caravane|chateau|manoir|moulin|domaine|suite)s?\b/

/** Ajoute le type de logement devant un titre qui ne dit pas ce qu'on loue */
/** Ville écrite proprement : « VALRAS PLAGE » → « Valras-Plage », « le rouget pers » → « Le Rouget-Pers » */
export function villePropre(ville: string): string {
  // Code postal et ponctuation retirés : « PONTARLIER, 25300 » → « PONTARLIER »
  // « Besançon, Franche-Comte » → « Besançon » : on garde la partie avant la virgule
  const v = (ville.split(',').map(x => x.trim()).find(x => x && !/^\d+$/.test(x)) ?? ville)
    .replace(/\(?\b\d{5}\b\)?/g, ' ')
    .replace(/[,;]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s-]+$/, '') || ville.trim()
  // On ne touche qu'aux villes écrites tout en majuscules ou tout en minuscules
  if (v !== v.toUpperCase() && v !== v.toLowerCase()) return v
  const petits = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'sur', 'sous', 'en', 'et', 'aux', 'au', "d'", "l'"])
  return v
    .toLowerCase()
    .split(/([ -])/)
    .map((m, i) => (m === ' ' || m === '-' ? m : i > 0 && petits.has(m) ? m : m.charAt(0).toUpperCase() + m.slice(1)))
    .join('')
    .replace(/ /g, '-')
    // Les communes qui commencent par un article gardent l'espace : « Le Rouget-Pers », « Le Dévoluy »
    .replace(/^(Le|La|Les)-/, '$1 ')
}

/** Titre d'annonce nettoyé : espaces, point final, première lettre en majuscule */
function titrePropre(titre: string): string {
  const t = titre.replace(/\s+/g, ' ').trim().replace(/[.;,:!]+$/, '').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function titreAvecType(titre: string, type?: string | null): string {
  const propre = titrePropre(titre)
  const t = type?.trim()
  if (!t || t === 'Autre' || MOTS_LOGEMENT.test(sansAccent(propre))) return propre
  return `${t} : ${propre}`
}

export function titreAnnonce(titre: string, villeBrute: string | null, max = 60): string {
  const propre = titrePropre(titre)
  if (!villeBrute?.trim()) return titreGoogle(propre, max)
  const ville = villePropre(villeBrute)
  // La ville est déjà dans le titre : on ne la répète pas
  if (sansAccent(propre).includes(sansAccent(ville.trim()))) {
    return `${propre} | LocaDirect`.length <= max ? `${propre} | LocaDirect` : titreGoogle(propre, max)
  }
  const fin = ` à ${ville.trim()}`
  const complet = `${propre}${fin}`
  if (`${complet} | LocaDirect`.length <= max) return `${complet} | LocaDirect`
  if (complet.length <= max) return complet
  const place = max - fin.length
  if (place < 15) return titreGoogle(complet, max)
  return `${titreGoogle(propre, place).replace(/ \| LocaDirect$/, '')}${fin}`
}

/** Le premier titre qui tient dans les 60 caractères de Google */
export function premierTitre(...candidats: string[]): string {
  return candidats.find(t => t.length <= 60) ?? titreGoogle(candidats[candidats.length - 1])
}

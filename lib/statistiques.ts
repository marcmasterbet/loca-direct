import { createClient } from '@supabase/supabase-js'

// Statistiques des logements et des fiches d'un compte, à partir des événements anonymes
// (voir lib/evenements.ts). Périodes de 7, 30 et 90 jours, comparées à la période précédente.

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export const PERIODES = [7, 30, 90] as const
export type Periode = (typeof PERIODES)[number]
export type Compteurs = { vues: number; whatsapp: number; telephone: number }
export type StatsPeriode = { actuelle: Compteurs; precedente: Compteurs }
/** Pour chaque logement ou fiche : les chiffres par période */
export type Statistiques = Record<string, Record<Periode, StatsPeriode>>

const vide = (): Compteurs => ({ vues: 0, whatsapp: 0, telephone: 0 })

export async function statistiquesDe(ids: string[]): Promise<Statistiques> {
  const resultat: Statistiques = {}
  for (const id of ids) {
    resultat[id] = {} as Record<Periode, StatsPeriode>
    for (const p of PERIODES) resultat[id][p] = { actuelle: vide(), precedente: vide() }
  }
  if (ids.length === 0) return resultat

  const maintenant = Date.now()
  const jour = 86_400_000
  const depuis = new Date(maintenant - 2 * 90 * jour).toISOString()
  const { data, error } = await supabase
    .from('evenements_contact')
    .select('cible_id, type, cree_le')
    .in('cible_id', ids)
    .gte('cree_le', depuis)
    .limit(100_000)
  if (error || !data) return resultat

  for (const e of data) {
    const age = (maintenant - new Date(e.cree_le).getTime()) / jour
    const cle = e.type === 'vue' ? 'vues' : e.type === 'whatsapp' ? 'whatsapp' : 'telephone'
    for (const p of PERIODES) {
      if (age < p) resultat[e.cible_id][p].actuelle[cle]++
      else if (age < 2 * p) resultat[e.cible_id][p].precedente[cle]++
    }
  }
  return resultat
}

/** D'où viennent les visiteurs des annonces sur les N derniers jours (Google, direct, Facebook…) */
export async function sourcesDesVues(jours: number): Promise<{ source: string; vues: number }[]> {
  const depuis = new Date(Date.now() - jours * 86_400_000).toISOString()
  const { data } = await supabase
    .from('evenements_contact')
    .select('source')
    .eq('type', 'vue')
    .gte('cree_le', depuis)
    .limit(100_000)
  const compte = new Map<string, number>()
  for (const e of data || []) {
    const s = !e.source ? 'Accès direct' : e.source === 'interne' ? 'Depuis le site' : e.source
    compte.set(s, (compte.get(s) || 0) + 1)
  }
  return [...compte.entries()].map(([source, vues]) => ({ source, vues })).sort((a, b) => b.vues - a.vues)
}


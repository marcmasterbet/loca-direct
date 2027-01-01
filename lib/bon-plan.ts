// Bon plan d'une annonce : une offre datée saisie par le propriétaire, qui disparaît seule après sa date de fin.

export type ChampsBonPlan = {
  bon_plan_debut?: string | null
  bon_plan_fin?: string | null
  bon_plan_prix?: number | string | null
  bon_plan_texte?: string | null
}

export type BonPlan = { debut: string; fin: string; prix: number; texte: string | null }

/** Aujourd'hui à Paris, au format AAAA-MM-JJ */
export function aujourdhuiParis(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris' }).format(new Date())
}

/** Le bon plan s'il est encore valable (sa date de fin n'est pas passée), sinon null */
export function bonPlanActif(v: ChampsBonPlan, aujourdhui = aujourdhuiParis()): BonPlan | null {
  const debut = v.bon_plan_debut?.slice(0, 10)
  const fin = v.bon_plan_fin?.slice(0, 10)
  const prix = Number(v.bon_plan_prix)
  if (!debut || !fin || !(prix > 0) || fin < aujourdhui || fin < debut) return null
  return { debut, fin, prix, texte: v.bon_plan_texte?.trim() || null }
}

const mois = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'UTC' })
const jour = (d: string) => mois.format(new Date(`${d}T12:00:00Z`)).replace('.', '').replace(/^1 /, '1er ')

/** « du 14 au 21 févr » ou « le 14 févr » */
export function periodeBonPlan(b: Pick<BonPlan, 'debut' | 'fin'>): string {
  if (b.debut === b.fin) return `le ${jour(b.debut)}`
  const [d, f] = [jour(b.debut), jour(b.fin)]
  const memeMois = b.debut.slice(0, 7) === b.fin.slice(0, 7)
  return memeMois ? `du ${d.split(' ')[0]} au ${f}` : `du ${d} au ${f}`
}

export const COLONNES_BON_PLAN = 'bon_plan_debut, bon_plan_fin, bon_plan_prix, bon_plan_texte'

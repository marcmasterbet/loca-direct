/** Prix par nuit trop bas pour être réel (1 €, 2 €…) : on l'ignore et on affiche « me contacter » */
export const PRIX_NUIT_MIN = 10

export function prixNuitValide(v: unknown): number | null {
  const n = Number(v)
  return Number.isFinite(n) && n >= PRIX_NUIT_MIN ? n : null
}

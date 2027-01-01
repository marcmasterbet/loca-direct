import { createClient } from '@supabase/supabase-js'
import { after } from 'next/server'
import { isAdmin } from './session'

// Compte les vues et les contacts, de façon anonyme : ni adresse IP, ni cookie, ni identifiant du visiteur.
// On garde seulement : quoi (logement ou pro), quel type (vue, WhatsApp, numéro affiché), d'où vient
// le visiteur (le nom du site précédent) et s'il est sur mobile ou ordinateur.
// Un contact n'est ni une réservation ni une conversation confirmée.

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export type CibleEvenement = 'logement' | 'prestataire'
export type TypeEvenement = 'vue' | 'whatsapp' | 'telephone'

const ROBOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp\/|headless|lighthouse|curl|wget|python|axios/i
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function source(entetes: Headers, refForce?: string | null): string | null {
  try {
    const ref = refForce ?? entetes.get('referer')
    if (!ref) return null
    const hote = new URL(ref).hostname.replace(/^www\./, '')
    return hote.endsWith('loca-direct.fr') ? 'interne' : hote.slice(0, 100)
  } catch {
    return null
  }
}

/**
 * Enregistre l'événement après la réponse, sans jamais ralentir ni bloquer le visiteur.
 * Rien n'est compté sur les versions de test Vercel, ni pour l'administrateur connecté.
 */
export async function enregistrerEvenement(
  entetes: Headers,
  cible: CibleEvenement,
  id: string,
  type: TypeEvenement,
  refForce?: string | null
) {
  const ua = entetes.get('user-agent') || ''
  if (!ua || ROBOTS.test(ua) || !UUID.test(id)) return
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return
  try {
    if (await isAdmin()) return
  } catch {
    // Pas de cookies lisibles : on compte normalement
  }
  const ligne = {
    cible_type: cible,
    cible_id: id,
    type,
    source: source(entetes, refForce),
    appareil: /mobi|android|iphone|ipad/i.test(ua) ? 'mobile' : 'ordinateur',
  }
  after(async () => {
    try {
      await supabase.from('evenements_contact').insert(ligne)
    } catch {
      // Un comptage raté ne doit jamais gêner le visiteur
    }
  })
}

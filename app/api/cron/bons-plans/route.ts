import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { EXPEDITEUR, REPONDRE_A } from '@/lib/emails'
import { emailBonsPlans, type LogementBonPlan } from '@/lib/bons-plans'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const resend = new Resend(process.env.RESEND_API_KEY)
const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.loca-direct.fr'

// Appelée par Vercel le dimanche à 7 h et 8 h UTC : on n'envoie qu'à 9 h, heure de Paris (hiver comme été)
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }
  const paris = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }))
  if (paris.getDay() !== 0 || paris.getHours() !== 9) return NextResponse.json({ ignore: 'pas encore 9 h à Paris' })
  const p = (n: number) => String(n).padStart(2, '0')
  const dimanche = `${paris.getFullYear()}-${p(paris.getMonth() + 1)}-${p(paris.getDate())}`

  const { data: envoi } = await supabase.from('newsletter_envois').select('*').eq('dimanche', dimanche).eq('statut', 'programme').maybeSingle()
  if (!envoi) return NextResponse.json({ ignore: 'aucun envoi programmé' })
  // Verrou : un seul passage envoie
  const { data: pris } = await supabase.from('newsletter_envois').update({ statut: 'en_cours' }).eq('id', envoi.id).eq('statut', 'programme').select('id')
  if (!pris?.length) return NextResponse.json({ ignore: 'déjà en cours' })

  const { data: vitrines } = await supabase
    .from('vitrines')
    .select('id, titre, ville, photos, prix_nuit, type_logement, capacite')
    .in('id', envoi.vitrines || [])
    .in('statut', ['active', 'bientot_dispo'])
  const parId = new Map((vitrines || []).map(v => [v.id, v]))
  const logements = (envoi.vitrines || []).map((id: string) => parId.get(id)).filter(Boolean) as LogementBonPlan[]

  const { data: abonnes } = await supabase.from('newsletter').select('email, jeton').eq('confirme', true).is('desinscrit_le', null)
  let envoyes = 0
  const liste = (abonnes || []).filter(a => a.jeton)
  for (let i = 0; i < liste.length; i += 100) {
    const lot = liste.slice(i, i + 100).map(a => {
      const lien = `${SITE}/api/newsletter/desinscrire?j=${a.jeton}`
      return {
        from: EXPEDITEUR,
        replyTo: REPONDRE_A,
        to: a.email,
        subject: envoi.sujet,
        html: emailBonsPlans(logements, envoi.intro || '', lien),
        headers: { 'List-Unsubscribe': `<${lien}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      }
    })
    const { error } = await resend.batch.send(lot)
    if (error) console.error('Bons plans, lot', i, error)
    else envoyes += lot.length
  }
  await supabase.from('newsletter_envois').update({ statut: 'envoye', envoye_le: new Date().toISOString(), nb_envois: envoyes }).eq('id', envoi.id)
  return NextResponse.json({ envoyes })
}

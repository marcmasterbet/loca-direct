import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { isAdmin } from '@/lib/session'
import { EXPEDITEUR, REPONDRE_A } from '@/lib/emails'
import { emailBonsPlans, prochainDimanche, SUJET_PAR_DEFAUT, type LogementBonPlan } from '@/lib/bons-plans'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const resend = new Resend(process.env.RESEND_API_KEY)
const ADMIN_EMAIL = 'marc.masterbet@gmail.com'
const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.loca-direct.fr'

async function logements(ids: string[]): Promise<LogementBonPlan[]> {
  if (!ids.length) return []
  const { data } = await supabase
    .from('vitrines')
    .select('id, titre, ville, photos, prix_nuit, type_logement, capacite')
    .in('id', ids)
  const parId = new Map((data || []).map(v => [v.id, v]))
  return ids.map(id => parId.get(id)).filter(Boolean) as LogementBonPlan[]
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const corps = await req.json()
  const ids: string[] = Array.isArray(corps.vitrines) ? corps.vitrines.filter((x: unknown) => typeof x === 'string').slice(0, 12) : []
  const sujet = typeof corps.sujet === 'string' && corps.sujet.trim() ? corps.sujet.trim().slice(0, 120) : SUJET_PAR_DEFAUT
  const intro = typeof corps.intro === 'string' ? corps.intro.slice(0, 1200) : ''
  const action = corps.action

  if (action === 'apercu' || action === 'test') {
    const html = emailBonsPlans(await logements(ids), intro, `${SITE}/bons-plans`)
    if (action === 'apercu') return NextResponse.json({ html })
    if (!ids.length) return NextResponse.json({ error: 'Choisissez au moins un logement.' }, { status: 400 })
    await resend.emails.send({ from: EXPEDITEUR, replyTo: REPONDRE_A, to: ADMIN_EMAIL, subject: `[Test] ${sujet}`, html })
    return NextResponse.json({ success: true })
  }

  if (action === 'programmer' || action === 'annuler') {
    const dimanche = prochainDimanche()
    if (action === 'programmer' && !ids.length) return NextResponse.json({ error: 'Choisissez au moins un logement.' }, { status: 400 })
    const { error } = await supabase.from('newsletter_envois').upsert(
      { dimanche, vitrines: ids, sujet, intro, statut: action === 'programmer' ? 'programme' : 'brouillon' },
      { onConflict: 'dimanche' }
    )
    if (error) return NextResponse.json({ error: 'Enregistrement impossible : la table newsletter_envois est-elle créée ?' }, { status: 500 })
    return NextResponse.json({ success: true, dimanche })
  }
  return NextResponse.json({ error: 'Action inconnue' }, { status: 400 })
}

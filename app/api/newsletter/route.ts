import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { randomBytes } from 'crypto'
import { emailBienvenueNewsletter, EXPEDITEUR, REPONDRE_A } from '@/lib/emails'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)
const resend = new Resend(process.env.RESEND_API_KEY)
const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.loca-direct.fr'
const EMAIL_OK = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export async function POST(req: Request) {
  try {
    const corps = await req.json()
    const email = String(corps.email || '').toLowerCase().trim()
    if (!EMAIL_OK.test(email) || email.length > 200) {
      return NextResponse.json({ error: 'Cette adresse e-mail ne semble pas complète.' }, { status: 400 })
    }
    const ville = typeof corps.ville === 'string' ? corps.ville.slice(0, 120) : null
    const source = typeof corps.source === 'string' ? corps.source.slice(0, 200) : null

    const { data: existant } = await supabase.from('newsletter').select('*').eq('email', email).maybeSingle()
    // Déjà inscrit et confirmé : rien à faire
    if (existant?.confirme && !existant?.desinscrit_le) return NextResponse.json({ success: true, deja: true })

    const jeton = randomBytes(24).toString('hex')
    // Inscription immédiate (pas de clic de confirmation demandé) ; e-mail de bienvenue avec désinscription
    const ligne = { email, jeton, ville, source, confirme: true, confirme_le: new Date().toISOString(), desinscrit_le: null }
    const { error } = existant
      ? await supabase.from('newsletter').update(ligne).eq('email', email)
      : await supabase.from('newsletter').insert(ligne)
    if (error) {
      console.error('Newsletter :', error)
      return NextResponse.json({ error: 'L’inscription n’a pas abouti. Réessayez dans un instant.' }, { status: 500 })
    }

    const { subject, html } = emailBienvenueNewsletter(`${SITE}/logements`, `${SITE}/api/newsletter/desinscrire?j=${jeton}`)
    const { data: envoi, error: erreurEnvoi } = await resend.emails.send({
      from: EXPEDITEUR,
      replyTo: REPONDRE_A,
      to: email,
      subject,
      html,
      headers: {
        'List-Unsubscribe': `<${SITE}/api/newsletter/desinscrire?j=${jeton}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })
    // Trace de l'e-mail de bienvenue : identifiant Resend, ou l'erreur exacte
    const trace = erreurEnvoi ? `erreur : ${erreurEnvoi.name} ${erreurEnvoi.message}`.slice(0, 300) : `envoyé : ${envoi?.id ?? '?'}`
    if (erreurEnvoi) console.error('Newsletter, e-mail de bienvenue :', erreurEnvoi)
    await supabase.from('newsletter').update({ email_bienvenue: trace }).eq('email', email)
    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('Newsletter :', e)
    return NextResponse.json({ error: 'L’inscription n’a pas abouti. Réessayez dans un instant.' }, { status: 500 })
  }
}

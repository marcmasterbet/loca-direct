import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { Resend } from 'resend'
import { setUserSession } from '@/lib/session'
import { emailConfirmation, EXPEDITEUR, REPONDRE_A } from '@/lib/emails'

const resend = new Resend(process.env.RESEND_API_KEY)

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  try {
    const { email, motDePasse } = await req.json()

    if (typeof email !== 'string' || typeof motDePasse !== 'string' || !email || !motDePasse || motDePasse.length > 200) {
      return NextResponse.json({ error: 'Tous les champs sont requis' }, { status: 400 })
    }

    const { data: user, error } = await supabase
      .from('directloca_users')
      .select('*')
      .eq('email', email.toLowerCase().trim())
      .single()

    if (error || !user) {
      return NextResponse.json({ error: 'Email ou mot de passe incorrect' }, { status: 401 })
    }

    const passwordMatch = await bcrypt.compare(motDePasse, user.mot_de_passe)
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Email ou mot de passe incorrect' }, { status: 401 })
    }

    if (!user.email_valide) {
      // Le mot de passe est bon : on renvoie tout de suite le lien de confirmation
      let token: string = user.token_validation
      if (!token) {
        token = crypto.randomBytes(32).toString('hex')
        await supabase.from('directloca_users').update({ token_validation: token }).eq('id', user.id)
      }
      try {
        const { subject, html } = emailConfirmation(`https://www.loca-direct.fr/valider-email/${token}`)
        await resend.emails.send({ from: EXPEDITEUR, replyTo: REPONDRE_A, to: user.email, subject, html })
      } catch (e) {
        console.error('Erreur renvoi confirmation:', e)
      }
      return NextResponse.json(
        {
          error: `Votre adresse n’est pas encore confirmée. Nous venons de vous renvoyer le lien de confirmation à ${user.email}. Ouvrez-le, puis reconnectez-vous. Pensez à regarder dans les courriers indésirables.`,
        },
        { status: 403 }
      )
    }

    if (user.statut === 'banni') {
      return NextResponse.json({ error: 'Ce compte a été suspendu' }, { status: 403 })
    }

    await setUserSession(user.id)

    await supabase
      .from('directloca_users')
      .update({ derniere_connexion: new Date().toISOString() })
      .eq('id', user.id)

    return NextResponse.json({ success: true })
  } catch (e) {
    console.error('Erreur connexion:', e)
    return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
  }
}
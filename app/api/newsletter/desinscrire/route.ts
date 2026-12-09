import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

async function desinscrire(jeton: string) {
  if (jeton.length < 20) return false
  const { data } = await supabase
    .from('newsletter')
    .update({ desinscrit_le: new Date().toISOString() })
    .eq('jeton', jeton)
    .select('email')
  return !!data?.length
}

// Lien dans chaque e-mail
export async function GET(req: Request) {
  const url = new URL(req.url)
  const ok = await desinscrire(url.searchParams.get('j') || '')
  return NextResponse.redirect(new URL(ok ? '/newsletter?etat=desinscrit' : '/newsletter?etat=lien', url))
}

// Désinscription en un clic depuis la messagerie (en-tête List-Unsubscribe)
export async function POST(req: Request) {
  const url = new URL(req.url)
  await desinscrire(url.searchParams.get('j') || '')
  return new NextResponse(null, { status: 200 })
}

import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(req: Request) {
  const url = new URL(req.url)
  const jeton = url.searchParams.get('j') || ''
  if (jeton.length < 20) return NextResponse.redirect(new URL('/newsletter?etat=lien', url))
  const { data } = await supabase
    .from('newsletter')
    .update({ confirme: true, confirme_le: new Date().toISOString(), desinscrit_le: null })
    .eq('jeton', jeton)
    .select('email')
  return NextResponse.redirect(new URL(data?.length ? '/newsletter?etat=confirme' : '/newsletter?etat=lien', url))
}

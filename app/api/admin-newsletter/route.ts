import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { isAdmin } from '@/lib/session'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  const { data, error } = await supabase.from('newsletter').select('*').order('email')
  if (error) return NextResponse.json({ error: 'Table newsletter introuvable' }, { status: 500 })
  const actifs = (data || []).filter(l => l.confirme && !l.desinscrit_le)
  const enAttente = (data || []).filter(l => !l.confirme && !l.desinscrit_le).length

  if (new URL(req.url).searchParams.get('format') === 'csv') {
    const cel = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const csv = ['email;ville;inscrit le;page', ...actifs.map(l => [l.email, l.ville, l.confirme_le, l.source].map(cel).join(';'))].join('\n')
    return new NextResponse('﻿' + csv, {
      headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="abonnes-bons-plans.csv"' },
    })
  }
  return NextResponse.json({ abonnes: actifs.length, enAttente })
}

import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import { isAdmin } from '@/lib/session'
import { prochainDimanche, SUJET_PAR_DEFAUT } from '@/lib/bons-plans'
import BonsPlansClient from './BonsPlansClient'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Bons plans de la semaine (admin)', robots: { index: false, follow: false } }

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export default async function AdminBonsPlans() {
  if (!(await isAdmin())) redirect('/admin')
  const dimanche = prochainDimanche()
  const [{ data: vitrines }, { data: envoi }, { count: abonnes }, { data: passes }] = await Promise.all([
    supabase
      .from('vitrines')
      .select('id, titre, ville, region, photos, prix_nuit, type_logement, created_at')
      .in('statut', ['active', 'bientot_dispo'])
      .order('created_at', { ascending: false }),
    supabase.from('newsletter_envois').select('*').eq('dimanche', dimanche).maybeSingle(),
    supabase.from('newsletter').select('email', { count: 'exact', head: true }).eq('confirme', true).is('desinscrit_le', null),
    supabase.from('newsletter_envois').select('dimanche, nb_envois, vitrines').eq('statut', 'envoye').order('dimanche', { ascending: false }).limit(8),
  ])
  return (
    <BonsPlansClient
      dimanche={dimanche}
      logements={vitrines || []}
      initial={{
        vitrines: envoi?.vitrines || [],
        sujet: envoi?.sujet || SUJET_PAR_DEFAUT,
        intro: envoi?.intro || '',
        statut: envoi?.statut || 'brouillon',
      }}
      abonnes={abonnes ?? 0}
      passes={passes || []}
    />
  )
}

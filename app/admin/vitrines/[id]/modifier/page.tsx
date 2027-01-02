import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createClient } from '@supabase/supabase-js'
import FormulaireLogement from '@/components/espace/FormulaireLogement'
import { depuisVitrine } from '@/lib/formulaire-logement'
import { isAdmin } from '@/lib/session'
import { statistiquesDe } from '@/lib/statistiques'
import Statistiques from '@/components/espace/Statistiques'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Modifier une annonce (admin)', robots: { index: false, follow: false } }

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

export default async function AdminModifierAnnonce({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect('/admin')
  const { id } = await params
  const { data: vitrine } = await supabase.from('vitrines').select('*').eq('id', id).maybeSingle()
  if (!vitrine) notFound()
  const stats = (await statistiquesDe([id]))[id]

  return (
    <div className="min-h-screen bg-surface text-ink">
      <main id="contenu" className="mx-auto flex max-w-[860px] flex-col gap-6 px-5 py-8 sm:px-8">
        <Link href="/admin/dashboard" className="self-start font-semibold text-brand-strong">
          Retour au tableau de bord
        </Link>
        <div className="flex flex-col gap-1">
          <span className="self-start rounded-[8px] bg-night px-2.5 py-1 text-sm font-semibold text-white">Admin</span>
          <h1 className="text-[28px] font-bold tracking-[-0.03em]">Modifier l’annonce</h1>
          <p className="text-base text-ink-soft">{vitrine.titre}</p>
        </div>
        <Statistiques stats={stats} libelleVues="Vues de l’annonce" />
        <FormulaireLogement
          id={id}
          initial={depuisVitrine(vitrine)}
          retour={{ href: '/admin/dashboard', label: 'Retour au tableau de bord' }}
        />
      </main>
    </div>
  )
}

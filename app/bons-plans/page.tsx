import type { Metadata } from 'next'
import { createClient } from '@supabase/supabase-js'
import SiteHeader from '@/components/site/SiteHeader'
import InscriptionBonsPlans from '@/components/site/InscriptionBonsPlans'
import ListingCard, { type ListingCardData } from '@/components/listing/ListingCard'
import { SITE_URL } from '@/lib/seo'
import { aujourdhuiParis, bonPlanActif } from '@/lib/bon-plan'

// Les offres expirées disparaissent : la page est recalculée au plus toutes les heures
export const revalidate = 3600

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

const TITRE = 'Bons plans location vacances en direct | LocaDirect'
const DESCRIPTION =
  'Les offres du moment des propriétaires : semaines libérées, prix réduits. Et chaque dimanche matin, notre sélection par e-mail.'

export const metadata: Metadata = {
  title: { absolute: TITRE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/bons-plans` },
  openGraph: { title: 'Les bons plans LocaDirect', description: DESCRIPTION, url: `${SITE_URL}/bons-plans` },
}

type Offre = ListingCardData & { equipements?: string[] | null }

async function offres(): Promise<Offre[]> {
  const { data, error } = await supabase
    .from('vitrines')
    .select(
      'id, titre, ville, prix_nuit, prix_a_partir, photos, type_logement, statut, equipements, created_at, bon_plan_debut, bon_plan_fin, bon_plan_prix, bon_plan_texte'
    )
    .eq('statut', 'active')
    .gte('bon_plan_fin', aujourdhuiParis())
    .order('bon_plan_debut', { ascending: true })
    .limit(48)
  if (error || !data) return []
  return (data as Offre[]).filter(v => bonPlanActif(v))
}

export default async function Page() {
  const liste = await offres()
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto flex max-w-[1280px] flex-col gap-12 px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex max-w-[68ch] flex-col gap-4">
          <h1 className="text-balance text-[34px] font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl">
            Les bons plans du moment
          </h1>
          <p className="text-lg leading-relaxed text-ink-soft">
            Semaines libérées, prix réduits hors saison&nbsp;: les offres indiquées par les propriétaires, toujours en
            direct et sans commission. Chaque offre disparaît après sa date de fin.
          </p>
        </div>

        {liste.length > 0 ? (
          <section aria-label="Offres en cours" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {liste.map(v => (
              <ListingCard
                key={v.id}
                v={v}
                badge={Array.isArray(v.equipements) && v.equipements.includes('chien_10kg') ? 'Chien accepté' : undefined}
              />
            ))}
          </section>
        ) : (
          <p className="rounded-[22px] bg-surface p-6 text-base text-ink-soft">
            Pas d’offre en cours pour l’instant. Inscrivez-vous&nbsp;: la sélection arrive chaque dimanche matin.
          </p>
        )}

        <div className="max-w-[640px] rounded-[26px] bg-white p-6 shadow-[0_0_0_1px_#e4e3ee,0_8px_24px_rgba(23,22,42,0.06)] sm:p-8">
          <InscriptionBonsPlans />
        </div>
      </main>
    </>
  )
}

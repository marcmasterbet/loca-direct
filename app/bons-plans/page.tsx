import type { Metadata } from 'next'
import SiteHeader from '@/components/site/SiteHeader'
import SiteFooter from '@/components/site/SiteFooter'
import InscriptionBonsPlans from '@/components/site/InscriptionBonsPlans'
import { SITE_URL } from '@/lib/seo'

const TITRE = 'Bons plans location vacances en direct | LocaDirect'
const DESCRIPTION =
  'Chaque dimanche matin, recevez les nouveaux logements et les dernières minutes, en direct avec le propriétaire et sans commission.'

export const metadata: Metadata = {
  title: { absolute: TITRE },
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/bons-plans` },
  openGraph: { title: 'Les bons plans LocaDirect', description: DESCRIPTION, url: `${SITE_URL}/bons-plans` },
}

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto flex max-w-[640px] flex-col gap-8 px-5 py-16 sm:py-24">
        <div className="flex flex-col gap-4">
          <h1 className="text-balance text-[34px] font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl">
            Les bons plans, chaque dimanche matin
          </h1>
          <p className="text-lg leading-relaxed text-ink-soft">
            Les nouveaux logements et les dernières minutes, toujours en direct avec le propriétaire, sans commission.
          </p>
        </div>
        <div className="rounded-[26px] bg-white p-6 shadow-[0_0_0_1px_#e4e3ee,0_8px_24px_rgba(23,22,42,0.06)] sm:p-8">
          <InscriptionBonsPlans />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

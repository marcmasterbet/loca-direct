import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/site/SiteHeader'
import SiteFooter from '@/components/site/SiteFooter'

export const metadata: Metadata = { title: 'Les bons plans LocaDirect', robots: { index: false, follow: true } }

const TEXTES: Record<string, [string, string]> = {
  confirme: ['C’est confirmé', 'Vous recevrez les bons plans LocaDirect chaque dimanche matin. Vous pouvez vous désinscrire à tout moment, en un clic, depuis chaque e-mail.'],
  desinscrit: ['Vous êtes désinscrit', 'Vous ne recevrez plus les bons plans LocaDirect. Vous pouvez vous réinscrire quand vous voulez, en bas de chaque annonce.'],
  lien: ['Ce lien ne fonctionne plus', 'Il a peut-être déjà servi. Pour vous inscrire de nouveau, entrez votre adresse en bas de n’importe quelle annonce.'],
}

export default async function Page({ searchParams }: { searchParams: Promise<{ etat?: string }> }) {
  const { etat } = await searchParams
  const [titre, texte] = TEXTES[etat || ''] ?? TEXTES.lien
  return (
    <>
      <SiteHeader />
      <main id="contenu" className="mx-auto flex max-w-[560px] flex-col gap-4 px-5 py-20">
        <h1 className="text-balance text-[32px] font-bold tracking-[-0.03em]">{titre}</h1>
        <p className="text-base leading-relaxed text-ink-soft">{texte}</p>
        <Link href="/logements" className="self-start font-semibold text-brand-strong">Voir les logements</Link>
      </main>
      <SiteFooter />
    </>
  )
}

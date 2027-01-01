import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { getSessionUserId } from '@/lib/session'
import { MIN_PRESTATAIRES_INDEX, NOINDEX, SITE_URL, premierTitre, villePropre } from '@/lib/seo'
import { REGIONS_METRO, REGIONS_SLUGS, slugifier, slugRegion } from '@/lib/france'
import { COLONNES_PUBLIQUES, METIERS, metierParSlug, type PrestatairePublic } from '@/lib/prestataires'
import SiteHeader from '@/components/site/SiteHeader'
import FilAriane from '@/components/pages/FilAriane'
import Faq from '@/components/pages/Faq'
import PrestatairesClient from '@/components/prestataires/PrestatairesClient'
import BandeauPros from '@/components/prestataires/BandeauPros'
import PrestataireCard from '@/components/prestataires/PrestataireCard'
import ListingCard, { type ListingCardData } from '@/components/listing/ListingCard'

export const dynamic = 'force-dynamic'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!)

type Props = { params: Promise<{ activite: string; region: string }> }

export async function generateStaticParams() {
  return METIERS.flatMap(m => Object.keys(REGIONS_SLUGS).map(region => ({ activite: m.slug, region })))
}

/**
 * Le dernier segment est soit une région (/prestataires/conciergerie/occitanie),
 * soit une ville (/prestataires/conciergerie/bordeaux). Une ville n'existe que si
 * au moins un professionnel de ce métier y est inscrit.
 */
async function donnees(activite: string, slug: string) {
  const m = metierParSlug(activite)
  if (!m) return null
  const region = REGIONS_SLUGS[slug]
  if (region) {
    const { data } = await supabase
      .from('prestataires')
      .select(COLONNES_PUBLIQUES)
      .eq('statut', 'active')
      .eq('activite', m.nom)
      .eq('region', region)
      .order('created_at', { ascending: false })
    return { m, region, ville: null as string | null, liste: (data || []) as PrestatairePublic[] }
  }
  const { data } = await supabase
    .from('prestataires')
    .select(COLONNES_PUBLIQUES)
    .eq('statut', 'active')
    .eq('activite', m.nom)
    .order('created_at', { ascending: false })
  const liste = ((data || []) as PrestatairePublic[]).filter(p => p.ville && slugifier(p.ville) === slug)
  if (!liste.length) return null
  const ville = villePropre(liste[0].ville!)
  return { m, region: liste[0].region || '', ville, liste }
}

/** Le lieu tel qu'on l'écrit dans une phrase : « en Occitanie », « à Bordeaux » */
const dansLieu = (d: { region: string; ville: string | null }) => (d.ville ? `à ${d.ville}` : `en ${d.region}`)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { activite, region } = await params
  const d = await donnees(activite, region)
  if (!d) return { title: 'Introuvable', robots: NOINDEX }
  const { m, liste } = d
  const lieu = d.ville ?? d.region
  // « conciergerie Airbnb {ville} » est la requête la plus tapée
  const titre = premierTitre(
    ...(m.slug === 'conciergerie' ? [`Conciergerie Airbnb ${dansLieu(d)} : location saisonnière`, `Conciergerie Airbnb ${dansLieu(d)}`] : []),
    ...(m.slug === 'menage' ? [`Ménage location saisonnière ${dansLieu(d)}`, `Ménage Airbnb ${dansLieu(d)}`] : []),
    `${m.court} location saisonnière ${lieu}`,
    `${m.court} ${dansLieu(d)}`,
    `${m.court} ${lieu}`
  )
  const description = `${liste.length} professionnel${liste.length > 1 ? 's' : ''} « ${m.court.toLowerCase()} » ${dansLieu(d)} pour votre location de vacances. Contact direct sur WhatsApp, sans intermédiaire ni commission.`
  return {
    title: { absolute: titre },
    description,
    alternates: { canonical: `${SITE_URL}/prestataires/${m.slug}/${region}` },
    // Une « ville » qui n'est qu'un code postal (94000) ne mérite pas d'être dans Google
    ...(liste.length < MIN_PRESTATAIRES_INDEX || (d.ville && /^\d+$/.test(d.ville)) ? { robots: NOINDEX } : {}),
    openGraph: { title: titre, description, url: `${SITE_URL}/prestataires/${m.slug}/${region}` },
  }
}

export default async function MetierRegionPage({ params }: Props) {
  const { activite, region: regionSlug } = await params
  const [d, isLoggedIn] = await Promise.all([donnees(activite, regionSlug), getSessionUserId().then(Boolean)])
  if (!d) notFound()
  const { m, region, ville, liste } = d
  const lieu = dansLieu(d)

  // Les villes de cette région où ce métier est présent (pages ville)
  const villes = ville
    ? []
    : Array.from(
        liste.reduce((acc, p) => {
          if (!p.ville?.trim()) return acc
          const s = slugifier(p.ville)
          const v = acc.get(s) ?? { nom: p.ville.trim(), nombre: 0 }
          acc.set(s, { ...v, nombre: v.nombre + 1 })
          return acc
        }, new Map<string, { nom: string; nombre: number }>())
      )
        .filter(([s]) => !REGIONS_SLUGS[s])
        .sort((a, b) => b[1].nombre - a[1].nombre)

  // Les autres régions où ce métier est présent
  const { data: tous } = await supabase.from('prestataires').select('region').eq('statut', 'active').eq('activite', m.nom)
  const autres = REGIONS_METRO.map(r => ({ ...r, nombre: (tous || []).filter(p => p.region === r.nom).length })).filter(
    r => r.nombre > 0 && r.slug !== regionSlug
  )

  // ── Enrichissement : uniquement des données réelles de la base ──
  const ids = new Set(liste.map(p => p.id))
  const [{ data: regionPros }, { data: metiersRegion }, { data: logementsRegion }] = await Promise.all([
    // Les autres pros du même métier dans la région (pour une page ville)
    ville && region
      ? supabase.from('prestataires').select(COLONNES_PUBLIQUES).eq('statut', 'active').eq('activite', m.nom).eq('region', region).limit(30)
      : Promise.resolve({ data: [] as PrestatairePublic[] }),
    // Les autres métiers présents dans la région
    region
      ? supabase.from('prestataires').select('activite, ville').eq('statut', 'active').eq('region', region)
      : Promise.resolve({ data: [] as { activite: string | null; ville: string | null }[] }),
    // Les logements de la région
    region
      ? supabase
          .from('vitrines')
          .select('id, titre, ville, prix_nuit, prix_a_partir, bon_plan_debut, bon_plan_fin, bon_plan_prix, bon_plan_texte, photos, type_logement, statut, equipements, created_at')
          .eq('statut', 'active')
          .eq('region', region)
          .order('created_at', { ascending: false })
          .limit(40)
      : Promise.resolve({ data: [] as ListingCardData[] }),
  ])
  const voisins = ((regionPros || []) as PrestatairePublic[]).filter(p => !ids.has(p.id)).slice(0, 6)

  // Tarifs réellement affichés par les pros de ce métier dans la région (au moins 2 pour en parler)
  const tarifs = [...liste, ...((regionPros || []) as PrestatairePublic[])]
    .filter((p, i, t) => t.findIndex(x => x.id === p.id) === i)
    .map(p => Number(p.tarif_horaire))
    .filter(n => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b)
  const fourchette = tarifs.length >= 2 ? { min: Math.round(tarifs[0]), max: Math.round(tarifs[tarifs.length - 1]), n: tarifs.length } : null

  // Autres métiers : dans la ville s'il y en a, sinon dans la région
  const autresMetiers = METIERS.filter(x => x.slug !== m.slug)
    .map(x => {
      const dansVille = ville
        ? (metiersRegion || []).filter(p => p.activite === x.nom && p.ville && slugifier(p.ville) === regionSlug).length
        : 0
      const dansRegion = (metiersRegion || []).filter(p => p.activite === x.nom).length
      return dansVille > 0
        ? { x, nombre: dansVille, href: `/prestataires/${x.slug}/${regionSlug}`, ou: `à ${ville}` }
        : dansRegion > 0 && slugRegion(region)
          ? { x, nombre: dansRegion, href: `/prestataires/${x.slug}/${slugRegion(region)}`, ou: `en ${region}` }
          : null
    })
    .filter((v): v is NonNullable<typeof v> => v !== null)

  // Logements : ceux de la ville d'abord, sinon ceux de la région
  const tousLogements = (logementsRegion || []) as ListingCardData[]
  const memeVille = ville ? tousLogements.filter(v => v.ville && slugifier(v.ville) === regionSlug) : []
  const logements = (memeVille.length ? memeVille : tousLogements).slice(0, 4)
  const logementsOu = memeVille.length ? `à ${ville}` : `en ${region}`
  const lienLogements = slugRegion(region) ? `/location-vacances/${slugRegion(region)}` : '/logements'

  return (
    <div className="bg-white text-ink">
      <SiteHeader isLoggedIn={isLoggedIn} current="prestataires" />
      <main id="contenu" className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 pb-20 sm:px-8">
        <FilAriane
          etapes={[
            { nom: 'Prestataires', href: '/prestataires' },
            { nom: m.court, href: `/prestataires/${m.slug}` },
            ...(ville
              ? [{ nom: region, href: `/prestataires/${m.slug}/${slugRegion(region) ?? ""}` }, { nom: ville }]
              : [{ nom: region }]),
          ]}
        />
        <header className="-mt-4 flex flex-col gap-4">
          <h1 className="text-balance text-[34px] font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl">
            {m.slug === 'conciergerie' && ville ? `Conciergerie Airbnb à ${ville}` : `${m.court} ${lieu}`}
          </h1>
          <p className="max-w-[68ch] text-lg leading-relaxed text-ink-soft">
            {liste.length
              ? `${liste.length} professionnel${liste.length > 1 ? 's' : ''} ${lieu} pour votre location saisonnière. ${m.intro}`
              : `Pas encore de professionnel « ${m.court.toLowerCase()} » inscrit ${lieu}. ${m.intro}`}
          </p>
        </header>

        {villes.length > 1 && (
          <nav aria-labelledby="villes" className="flex flex-col gap-3">
            <h2 id="villes" className="text-lg font-bold">
              {m.court} par ville en {region}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {villes.map(([s, v]) => (
                <li key={s}>
                  <Link
                    href={`/prestataires/${m.slug}/${s}`}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-ink no-underline hover:bg-brand-soft hover:text-brand-strong"
                  >
                    {v.nom}
                    <span className="font-normal text-muted">{v.nombre}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {liste.length > 0 ? (
          <Suspense>
            <PrestatairesClient prestataires={liste} chemin={`/prestataires/${m.slug}/${regionSlug}`} metierFixe regionFixe />
          </Suspense>
        ) : (
          <div className="flex flex-col items-start gap-3 rounded-[26px] bg-surface p-8 sm:p-10">
            <h2 className="text-xl font-bold">Aucun professionnel pour l’instant en {region}</h2>
            <p className="text-base text-ink-soft">Voyez les professionnels des autres régions, certains se déplacent.</p>
            <Link
              href={`/prestataires/${m.slug}`}
              className="mt-2 flex min-h-[48px] items-center rounded-[14px] bg-brand px-5 text-base font-bold text-white no-underline hover:bg-brand-strong"
            >
              Voir tous les professionnels « {m.court.toLowerCase()} »
            </Link>
          </div>
        )}

        <section aria-labelledby="bien-choisir" className="flex flex-col gap-4 rounded-[26px] bg-surface p-6 sm:p-8">
          <h2 id="bien-choisir" className="text-[22px] font-bold tracking-[-0.02em]">
            Bien choisir {m.slug === 'conciergerie' ? 'sa conciergerie' : `son professionnel « ${m.court.toLowerCase()} »`} {lieu}
          </h2>
          <ul className="flex max-w-[72ch] list-disc flex-col gap-2 pl-5 text-base leading-relaxed text-ink-soft">
            {m.conseils.map(c => (
              <li key={c}>{c}</li>
            ))}
            <li>Écrivez-lui directement sur WhatsApp en donnant l’adresse du logement, le nombre de séjours par an et vos dates : la réponse sera plus précise.</li>
          </ul>
          {fourchette && (
            <p className="max-w-[72ch] text-base leading-relaxed text-ink-soft">
              <strong className="font-semibold text-ink">Tarifs affichés {`en ${region}`}&nbsp;:</strong> de {fourchette.min}&nbsp;€ à{' '}
              {fourchette.max}&nbsp;€ de l’heure, d’après les {fourchette.n} professionnels «&nbsp;{m.court.toLowerCase()}&nbsp;» qui
              indiquent un tarif sur LocaDirect. Les autres travaillent sur devis.
            </p>
          )}
        </section>

        {voisins.length > 0 && (
          <section aria-labelledby="voisins" className="flex flex-col gap-5">
            <h2 id="voisins" className="text-[22px] font-bold tracking-[-0.02em]">
              Autres professionnels «&nbsp;{m.court.toLowerCase()}&nbsp;» en {region}
            </h2>
            <p className="-mt-2 max-w-[68ch] text-base text-ink-soft">
              Certains se déplacent dans toute la région : demandez-leur s’ils interviennent {lieu}.
            </p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {voisins.map(p => (
                <PrestataireCard key={p.id} p={p} />
              ))}
            </div>
          </section>
        )}

        {logements.length > 0 && (
          <section aria-labelledby="logements" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="logements" className="text-[22px] font-bold tracking-[-0.02em]">
                Locations de vacances {logementsOu}
              </h2>
              <Link href={lienLogements} className="flex min-h-[44px] items-center text-base font-bold text-brand no-underline hover:underline">
                Tous les logements en {region}
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {logements.map(v => (
                <ListingCard key={v.id} v={v} />
              ))}
            </div>
          </section>
        )}

        {autresMetiers.length > 0 && (
          <nav aria-labelledby="autres-metiers" className="flex flex-col gap-3">
            <h2 id="autres-metiers" className="text-lg font-bold">
              Autres services pour votre location
            </h2>
            <ul className="flex flex-wrap gap-2">
              {autresMetiers.map(({ x, nombre, href, ou }) => (
                <li key={x.slug}>
                  <Link
                    href={href}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-ink no-underline hover:bg-brand-soft hover:text-brand-strong"
                  >
                    {x.court} {ou}
                    <span className="font-normal text-muted">{nombre}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <Faq
          titre={`${m.court} ${lieu} : vos questions`}
          questions={[
            {
              q: `Comment choisir un professionnel « ${m.court.toLowerCase()} » ${lieu} ?`,
              r: `${m.conseils.join(' ')}`,
            },
            ...(fourchette
              ? [
                  {
                    q: `Combien coûte un professionnel « ${m.court.toLowerCase()} » ${lieu} ?`,
                    r: `Sur LocaDirect, les ${fourchette.n} professionnels de ce métier en ${region} qui affichent un tarif demandent de ${fourchette.min} € à ${fourchette.max} € de l’heure. Le prix dépend de la taille du logement, du nombre de séjours et des services compris : demandez un devis.`,
                  },
                ]
              : []),
            {
              q: `Comment contacter un professionnel ${lieu} ?`,
              r: 'Touchez « WhatsApp » sur sa fiche : la conversation s’ouvre directement avec lui. Vous pouvez aussi afficher son numéro pour l’appeler. Aucun compte n’est nécessaire.',
            },
            {
              q: 'LocaDirect prend-il une commission ?',
              r: 'Non. Vous contactez le professionnel directement sur WhatsApp ou par téléphone et vous vous mettez d’accord avec lui.',
            },
          ]}
        />

        {autres.length > 0 && !ville && (
          <nav aria-labelledby="autres-regions" className="flex flex-col gap-3">
            <h2 id="autres-regions" className="text-lg font-bold">
              {m.court} dans les autres régions
            </h2>
            <ul className="flex flex-wrap gap-2">
              {autres.map(r => (
                <li key={r.slug}>
                  <Link
                    href={`/prestataires/${m.slug}/${r.slug}`}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-semibold text-ink no-underline hover:bg-brand-soft hover:text-brand-strong"
                  >
                    {r.nom}
                    <span className="font-normal text-muted">{r.nombre}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <BandeauPros
          href={isLoggedIn ? '/espace/devenir-prestataire' : '/rejoindre-annuaire'}
          titre={`Vous êtes « ${m.court.toLowerCase()} » ${lieu} ?`}
        />
      </main>
    </div>
  )
}

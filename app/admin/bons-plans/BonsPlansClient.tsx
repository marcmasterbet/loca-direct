'use client'

import { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Champ } from '@/components/forms/Champ'
import { Zone } from '@/components/espace/briques'

type Logement = { id: string; titre: string | null; ville: string | null; region: string | null; photos: string[] | null; prix_nuit: number | null; type_logement: string | null }
type Passe = { dimanche: string; nb_envois: number | null; vitrines: string[] | null }

const MAX = 12

function dateLongue(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
}

export default function BonsPlansClient({
  dimanche,
  logements,
  initial,
  abonnes,
  passes,
}: {
  dimanche: string
  logements: Logement[]
  initial: { vitrines: string[]; sujet: string; intro: string; statut: string }
  abonnes: number
  passes: Passe[]
}) {
  const [choisis, setChoisis] = useState<string[]>(initial.vitrines)
  const [sujet, setSujet] = useState(initial.sujet)
  const [intro, setIntro] = useState(initial.intro)
  const [statut, setStatut] = useState(initial.statut)
  const [filtre, setFiltre] = useState('')
  const [apercu, setApercu] = useState('')
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null)
  const [envoi, setEnvoi] = useState(false)

  const dejaMis = useMemo(() => new Set(passes.flatMap(p => p.vitrines || [])), [passes])
  const visibles = useMemo(() => {
    const f = filtre.trim().toLowerCase()
    return f ? logements.filter(l => [l.titre, l.ville, l.region, l.type_logement].join(' ').toLowerCase().includes(f)) : logements
  }, [logements, filtre])

  const basculer = (id: string) => {
    setStatut(s => (s === 'programme' ? 'brouillon' : s))
    setChoisis(c => (c.includes(id) ? c.filter(x => x !== id) : c.length >= MAX ? c : [...c, id]))
  }

  async function action(nom: 'apercu' | 'test' | 'programmer' | 'annuler') {
    setEnvoi(true)
    setMessage(null)
    try {
      const r = await fetch('/api/admin-bons-plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: nom, vitrines: choisis, sujet, intro }),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      if (nom === 'apercu') setApercu(d.html)
      if (nom === 'test') setMessage({ ok: true, texte: 'E-mail de test envoyé sur marc.masterbet@gmail.com.' })
      if (nom === 'programmer') {
        setStatut('programme')
        setMessage({ ok: true, texte: `Programmé : l’e-mail partira ${dateLongue(dimanche)} à 9 h.` })
      }
      if (nom === 'annuler') {
        setStatut('brouillon')
        setMessage({ ok: true, texte: 'Envoi annulé. Votre sélection est gardée.' })
      }
    } catch (e) {
      setMessage({ ok: false, texte: e instanceof Error && e.message ? e.message : 'L’action n’a pas abouti. Réessayez.' })
    }
    setEnvoi(false)
  }

  const btn = 'inline-flex min-h-[44px] items-center rounded-[12px] px-4 text-base font-semibold disabled:opacity-60'
  return (
    <div className="min-h-screen bg-surface text-ink">
      <main id="contenu" className="mx-auto flex max-w-[1100px] flex-col gap-6 px-5 py-8 sm:px-8">
        <Link href="/admin/dashboard" className="self-start font-semibold text-brand-strong">Retour au tableau de bord</Link>
        <div className="flex flex-col gap-1">
          <h1 className="text-[28px] font-bold tracking-[-0.03em]">Bons plans de {dateLongue(dimanche)}</h1>
          <p className="text-base text-ink-soft">
            {abonnes.toLocaleString('fr-FR')} abonné{abonnes > 1 ? 's' : ''} · envoi à 9 h ·{' '}
            {statut === 'programme' ? <strong className="text-mint-ink">programmé</strong> : statut === 'envoye' ? <strong>déjà envoyé</strong> : 'pas encore programmé'}
          </p>
        </div>

        <section className="flex flex-col gap-3 rounded-[18px] bg-white p-5 shadow-[0_0_0_1px_#e4e3ee]">
          <Champ label="Objet de l’e-mail" value={sujet} onChange={setSujet} />
          <Zone label="Petit mot d’introduction (facultatif)" rows={3} value={intro} onChange={setIntro} max={1200} />
          <p className="text-base font-semibold">
            {choisis.length} logement{choisis.length > 1 ? 's' : ''} choisi{choisis.length > 1 ? 's' : ''} sur {MAX} au maximum
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={envoi} onClick={() => action('apercu')} className={`${btn} bg-surface text-ink`}>Voir l’aperçu</button>
            <button type="button" disabled={envoi} onClick={() => action('test')} className={`${btn} bg-surface text-ink`}>M’envoyer un test</button>
            {statut === 'programme' ? (
              <button type="button" disabled={envoi} onClick={() => action('annuler')} className={`${btn} bg-surface text-ink`}>Annuler l’envoi</button>
            ) : (
              <button type="button" disabled={envoi || statut === 'envoye'} onClick={() => action('programmer')} className={`${btn} bg-brand text-white hover:bg-brand-strong`}>
                Programmer pour dimanche 9 h
              </button>
            )}
          </div>
          {message && (
            <p role={message.ok ? 'status' : 'alert'} className={`text-base font-semibold ${message.ok ? 'text-mint-ink' : 'text-red-700'}`}>{message.texte}</p>
          )}
        </section>

        {apercu && (
          <section aria-label="Aperçu de l’e-mail" className="overflow-hidden rounded-[18px] bg-white shadow-[0_0_0_1px_#e4e3ee]">
            <iframe title="Aperçu de l’e-mail" srcDoc={apercu} sandbox="" className="h-[720px] w-full" />
          </section>
        )}

        <section className="flex flex-col gap-3">
          <Champ label="Chercher un logement (ville, titre, région)" value={filtre} onChange={setFiltre} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {visibles.map(l => {
              const coche = choisis.includes(l.id)
              const rang = choisis.indexOf(l.id) + 1
              return (
                <li key={l.id}>
                  <button
                    type="button"
                    aria-pressed={coche}
                    onClick={() => basculer(l.id)}
                    className={`flex w-full items-center gap-3 rounded-[14px] bg-white p-2 text-left ${coche ? 'shadow-[0_0_0_2px_#5534e8]' : 'shadow-[0_0_0_1px_#e4e3ee] hover:shadow-[0_0_0_1px_#b9b3f5]'}`}
                  >
                    <span className="relative h-16 w-20 shrink-0 overflow-hidden rounded-[10px] bg-surface">
                      {l.photos?.[0] && <Image src={l.photos[0]} alt="" fill sizes="80px" className="object-cover" />}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold">{l.titre || 'Sans titre'}</span>
                      <span className="truncate text-sm text-ink-soft">{[l.ville, l.prix_nuit ? `${l.prix_nuit} €/nuit` : null].filter(Boolean).join(' · ')}</span>
                      {dejaMis.has(l.id) && <span className="text-sm text-muted">Déjà mis en avant</span>}
                    </span>
                    <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${coche ? 'bg-brand text-white' : 'bg-surface text-muted'}`}>
                      {coche ? rang : '+'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </main>
    </div>
  )
}

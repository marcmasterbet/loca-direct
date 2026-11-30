'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'

const CLE = 'ld_conseils_vus'

function dejaVus(): boolean {
  try {
    return sessionStorage.getItem(CLE) === '1'
  } catch {
    return false
  }
}

function marquerVus() {
  try {
    sessionStorage.setItem(CLE, '1')
  } catch {
    /* navigation privée : la fenêtre se réaffichera, sans gravité */
  }
}

const CONSEILS: [string, string][] = [
  ['Demandez un contrat écrit', 'Dates, prix total, adresse exacte, caution et conditions d’annulation, signé par les deux parties.'],
  ['Vérifiez que le logement existe', 'Demandez l’adresse précise, un appel vidéo ou des photos récentes. Cherchez l’adresse sur une carte.'],
  ['Payez par un moyen traçable', 'Un virement sur un compte au nom du propriétaire ou de la conciergerie qui publie l’annonce, et un acompte raisonnable. Jamais de mandat cash, coupons (PCS, Transcash), cryptomonnaie ni Western Union.'],
  ['Méfiez-vous des signaux d’alerte', 'Prix très bas, urgence à payer, propriétaire « à l’étranger » qui ne peut pas faire visiter, demande de vos codes bancaires.'],
  ['Renseignez-vous sur les règles du lieu', 'Taxe de séjour, frais à payer sur place, animaux, nombre de personnes : faites tout confirmer par écrit.'],
]

/**
 * Fenêtre de conseils affichée au premier contact (une fois par visite) :
 * `demander(suite)` ouvre la fenêtre, ou lance directement `suite` si elle a déjà été lue.
 */
export function useConseilsAvantContact() {
  const [ouvert, setOuvert] = useState(false)
  const suiteRef = useRef<(() => void) | null>(null)

  const demander = useCallback((suite: () => void) => {
    if (dejaVus()) return suite()
    suiteRef.current = suite
    setOuvert(true)
  }, [])

  const fenetre = (
    <FenetreConseils
      ouvert={ouvert}
      onFermer={() => setOuvert(false)}
      onContinuer={() => {
        marquerVus()
        setOuvert(false)
        suiteRef.current?.()
      }}
    />
  )

  return { demander, fenetre }
}

function FenetreConseils({ ouvert, onFermer, onContinuer }: { ouvert: boolean; onFermer: () => void; onContinuer: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (ouvert && !d.open) d.showModal()
    if (!ouvert && d.open) d.close()
  }, [ouvert])

  return (
    <dialog
      ref={ref}
      onClose={onFermer}
      aria-labelledby="conseils-titre"
      className="m-auto w-[min(560px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] rounded-[26px] bg-white p-0 text-ink backdrop:bg-[#17162a]/60"
    >
      <div className="flex flex-col gap-5 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id="conseils-titre" className="text-[22px] font-bold leading-tight tracking-[-0.02em]">
            Avant de contacter le propriétaire
          </h2>
          <button
            type="button"
            onClick={onFermer}
            aria-label="Fermer"
            className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-2xl text-ink-soft hover:bg-surface"
          >
            ×
          </button>
        </div>
        <p className="text-base leading-relaxed text-ink-soft">
          Vous allez échanger en direct, sans intermédiaire. LocaDirect n’intervient ni dans la réservation ni dans le
          paiement, et ne vous demandera jamais de payer. Quelques réflexes pour louer sereinement&nbsp;:
        </p>
        <ul className="flex flex-col gap-3">
          {CONSEILS.map(([titre, texte]) => (
            <li key={titre} className="rounded-2xl bg-surface p-4">
              <p className="text-base font-bold">{titre}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-soft">{texte}</p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink-soft">
          Un doute sur une annonce ? Signalez-la depuis le bas de la page.{' '}
          <Link href="/blog/louer-en-securite" target="_blank" className="font-semibold text-brand">
            Lire le guide pour louer en sécurité
          </Link>
        </p>
        <button
          type="button"
          onClick={onContinuer}
          autoFocus
          className="flex min-h-[52px] items-center justify-center rounded-2xl bg-brand px-5 text-base font-bold text-white hover:bg-brand-strong"
        >
          J’ai compris, contacter le propriétaire
        </button>
      </div>
    </dialog>
  )
}

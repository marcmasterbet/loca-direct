'use client'

import { useState } from 'react'
import type { Periode, StatsPeriode } from '@/lib/statistiques'

const PERIODES: Periode[] = [7, 30, 90]

function evolution(actuel: number, precedent: number, periode: Periode) {
  const ecart = actuel - precedent
  if (actuel === 0 && precedent === 0) return null
  if (ecart === 0) return `comme les ${periode} jours précédents`
  return `${ecart > 0 ? '+' : '−'}${Math.abs(ecart)} par rapport aux ${periode} jours précédents`
}

/** Vues et contacts d'un logement ou d'une fiche, dans l'espace du propriétaire ou du pro. */
export default function Statistiques({
  stats,
  libelleVues,
}: {
  stats: Record<Periode, StatsPeriode> | undefined
  libelleVues: string
}) {
  const [periode, setPeriode] = useState<Periode>(30)
  if (!stats) return null
  const { actuelle, precedente } = stats[periode]
  const chiffres = [
    { label: libelleVues, valeur: actuelle.vues, avant: precedente.vues },
    { label: 'Clics WhatsApp', valeur: actuelle.whatsapp, avant: precedente.whatsapp },
    { label: 'Numéro affiché', valeur: actuelle.telephone, avant: precedente.telephone },
  ]

  return (
    <div className="flex flex-col gap-3 rounded-[14px] bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-base font-bold">Statistiques</h4>
        <div role="group" aria-label="Période" className="flex gap-1">
          {PERIODES.map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriode(p)}
              aria-pressed={p === periode}
              className={`min-h-[36px] rounded-full px-3 text-sm font-semibold ${
                p === periode ? 'bg-ink text-white' : 'bg-white text-ink-soft shadow-[0_0_0_1px_#e4e3ee] hover:text-ink'
              }`}
            >
              {p} jours
            </button>
          ))}
        </div>
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {chiffres.map(c => (
          <div key={c.label} className="flex flex-col gap-0.5">
            <dt className="text-sm text-muted">{c.label}</dt>
            <dd className="text-[22px] font-bold tabular-nums">{c.valeur}</dd>
            {evolution(c.valeur, c.avant, periode) && (
              <dd className="text-sm text-ink-soft">{evolution(c.valeur, c.avant, periode)}</dd>
            )}
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted">
        Un clic WhatsApp est un visiteur qui a ouvert la conversation pour vous écrire, pas une réservation. Chiffres
        anonymes, comptés depuis janvier 2027.
      </p>
    </div>
  )
}

'use client'

import { useId, useState } from 'react'

/** Inscription aux bons plans : une adresse e-mail, rien de plus */
export default function InscriptionBonsPlans({ ville, sombre = false }: { ville?: string | null; sombre?: boolean }) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [etat, setEtat] = useState<'repos' | 'envoi' | 'ok' | 'erreur'>('repos')
  const [message, setMessage] = useState('')

  async function envoyer(e: React.FormEvent) {
    e.preventDefault()
    setEtat('envoi')
    try {
      const r = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, ville, source: window.location.pathname }),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setEtat('ok')
      setMessage(d.deja ? 'Vous êtes déjà inscrit : à dimanche !' : 'Presque fini : cliquez sur le lien que nous venons de vous envoyer par e-mail.')
    } catch (err) {
      setEtat('erreur')
      setMessage(err instanceof Error && err.message ? err.message : 'L’inscription n’a pas abouti. Réessayez dans un instant.')
    }
  }

  const texte = sombre ? 'text-muted' : 'text-ink-soft'
  return (
    <section aria-labelledby={`${id}-titre`} className="flex flex-col gap-3">
      <h2 id={`${id}-titre`} className="text-balance text-[20px] font-bold tracking-[-0.02em] text-ink">
        Recevez les bons plans
      </h2>
      <p className={`max-w-[56ch] text-base leading-relaxed ${texte}`}>
        Chaque dimanche matin, les nouveaux logements et les dernières minutes, en direct avec le propriétaire.
      </p>
      {etat === 'ok' ? (
        <p role="status" className="rounded-[14px] bg-brand-soft px-4 py-3 text-base font-semibold text-brand-strong">{message}</p>
      ) : (
        <form onSubmit={envoyer} className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor={`${id}-email`} className="text-sm font-semibold text-ink">Votre adresse e-mail</label>
            <input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={e => { setEmail(e.target.value); if (etat === 'erreur') setEtat('repos') }}
              aria-invalid={etat === 'erreur'}
              aria-describedby={etat === 'erreur' ? `${id}-erreur` : undefined}
              className="min-h-[48px] w-full rounded-[14px] border-0 bg-white px-4 text-base text-ink shadow-[inset_0_0_0_1.5px_#e4e3ee] focus:shadow-[inset_0_0_0_2px_#5534e8]"
            />
          </div>
          <button
            type="submit"
            disabled={etat === 'envoi'}
            className="min-h-[48px] rounded-[14px] bg-brand px-5 text-base font-bold text-white hover:bg-brand-strong disabled:opacity-60"
          >
            {etat === 'envoi' ? 'Inscription…' : 'S’inscrire pour recevoir les bons plans'}
          </button>
        </form>
      )}
      {etat === 'erreur' && <p id={`${id}-erreur`} role="alert" className="text-sm font-semibold text-red-700">{message}</p>}
      <p className="text-sm text-muted">Un e-mail par semaine. Désinscription en un clic.</p>
    </section>
  )
}

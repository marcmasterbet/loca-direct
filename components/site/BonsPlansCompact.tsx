'use client'

import { useId, useState } from 'react'

/** Petit encart d'inscription aux bons plans (posé sur la carte de l'accueil) */
export default function BonsPlansCompact({ className = '' }: { className?: string }) {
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
        body: JSON.stringify({ email, source: `${window.location.pathname}#carte` }),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setEtat('ok')
    } catch (err) {
      setEtat('erreur')
      setMessage(err instanceof Error && err.message ? err.message : 'L’inscription n’a pas abouti. Réessayez.')
    }
  }

  return (
    <section
      aria-labelledby={`${id}-t`}
      className={`pointer-events-auto max-w-[340px] flex-col gap-2 rounded-[16px] bg-white p-3 shadow-[0_0_0_1px_#e4e3ee,0_4px_16px_rgba(23,22,42,0.08)] ${className}`}
    >
      <div className="flex flex-col gap-0.5">
        <h2 id={`${id}-t`} className="text-[15px] font-bold text-ink">
          Les bons plans, avant tout le monde
        </h2>
        <p className="text-sm text-ink-soft">Chaque dimanche, notre sélection de logements en direct, sans commission.</p>
      </div>
      {etat === 'ok' ? (
        <p role="status" className="text-sm font-semibold text-brand-strong">C’est noté : à dimanche !</p>
      ) : (
        <form onSubmit={envoyer} className="flex gap-1.5">
          <label htmlFor={`${id}-e`} className="sr-only">Votre adresse e-mail</label>
          <input
            id={`${id}-e`}
            type="email"
            required
            autoComplete="email"
            placeholder="Votre adresse e-mail"
            value={email}
            onChange={e => { setEmail(e.target.value); if (etat === 'erreur') setEtat('repos') }}
            aria-invalid={etat === 'erreur'}
            className="min-h-[40px] min-w-0 flex-1 rounded-[10px] border-0 bg-surface px-3 text-sm text-ink shadow-[inset_0_0_0_1px_#e4e3ee] focus:shadow-[inset_0_0_0_2px_#5534e8]"
          />
          <button
            type="submit"
            disabled={etat === 'envoi'}
            className="min-h-[40px] rounded-[10px] bg-brand px-3 text-sm font-bold text-white hover:bg-brand-strong disabled:opacity-60"
          >
            {etat === 'envoi' ? '…' : 'Je m’inscris'}
          </button>
        </form>
      )}
      {etat === 'erreur' && <p role="alert" className="text-sm font-semibold text-red-700">{message}</p>}
    </section>
  )
}

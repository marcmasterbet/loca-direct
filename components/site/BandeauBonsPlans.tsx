'use client'

import { useEffect, useId, useState } from 'react'
import { usePathname } from 'next/navigation'

const CLE = 'ld_bandeau_bons_plans'

/** Bandeau violet tout en haut du site : s'inscrire aux bons plans avec son e-mail */
export default function BandeauBonsPlans() {
  const id = useId()
  const chemin = usePathname() || ''
  const [masque, setMasque] = useState(false)
  const [email, setEmail] = useState('')
  const [etat, setEtat] = useState<'repos' | 'envoi' | 'ok' | 'erreur'>('repos')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let vu = false
    try { vu = localStorage.getItem(CLE) === '1' } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du choix enregistré après l'affichage
    setMasque(vu)
  }, [])

  const cacher = () => {
    setMasque(true)
    try { localStorage.setItem(CLE, '1') } catch {}
  }

  if (masque || chemin.startsWith('/admin') || chemin.startsWith('/espace') || chemin === '/bons-plans') return null

  async function envoyer(e: React.FormEvent) {
    e.preventDefault()
    setEtat('envoi')
    try {
      const r = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source: `${window.location.pathname}#bandeau` }),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setEtat('ok')
      try { localStorage.setItem(CLE, '1') } catch {}
    } catch (err) {
      setEtat('erreur')
      setMessage(err instanceof Error && err.message ? err.message : 'L’inscription n’a pas abouti. Réessayez.')
    }
  }

  return (
    <aside data-bandeau-bons-plans aria-labelledby={`${id}-t`} className="bg-brand text-white">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
        <p id={`${id}-t`} className="text-[15px] font-bold">
          Les bons plans, avant tout le monde
        </p>
        {etat === 'ok' ? (
          <p role="status" className="text-[15px] font-semibold">C’est noté : à dimanche !</p>
        ) : (
          <form onSubmit={envoyer} className="flex w-full max-w-[420px] gap-1.5 sm:w-auto">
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
              className="min-h-[40px] min-w-0 flex-1 rounded-[10px] border-0 bg-white px-3 text-[15px] text-ink sm:w-[240px]"
            />
            <button
              type="submit"
              disabled={etat === 'envoi'}
              className="min-h-[40px] rounded-[10px] bg-night px-4 text-[15px] font-bold text-white hover:bg-black disabled:opacity-60"
            >
              {etat === 'envoi' ? '…' : 'Je m’inscris'}
            </button>
          </form>
        )}
        <button
          type="button"
          onClick={cacher}
          aria-label="Fermer le bandeau des bons plans"
          className="flex h-10 w-10 items-center justify-center rounded-full text-xl leading-none text-white/90 hover:bg-white/15"
        >
          ×
        </button>
        {etat === 'erreur' && <p role="alert" className="w-full text-center text-sm font-semibold">{message}</p>}
      </div>
    </aside>
  )
}

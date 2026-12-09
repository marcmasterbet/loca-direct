'use client'

import { usePathname } from 'next/navigation'
import InscriptionBonsPlans from './InscriptionBonsPlans'

/** Inscription en pied de page, sauf là où le formulaire est déjà dans la page */
export default function BonsPlansPied() {
  const chemin = usePathname() || ''
  if (chemin === '/bons-plans' || chemin.startsWith('/vitrine/')) return null
  return (
    <div className="max-w-[640px] border-t border-line pt-8">
      <InscriptionBonsPlans />
    </div>
  )
}

import { gabarit, echapper } from './emails'
import { prixNuitValide } from './prix'

const SITE = process.env.NEXT_PUBLIC_APP_URL || 'https://www.loca-direct.fr'

export type LogementBonPlan = {
  id: string
  titre: string | null
  ville: string | null
  photos: string[] | null
  prix_nuit: number | null
  type_logement?: string | null
  capacite?: number | null
}

export const SUJET_PAR_DEFAUT = 'Les bons plans LocaDirect de la semaine'

/** E-mail des bons plans : la sélection choisie par Marc */
export function emailBonsPlans(logements: LogementBonPlan[], intro: string, desinscription: string) {
  const cartes = logements
    .map(l => {
      const lien = `${SITE}/vitrine/${l.id}?utm_source=newsletter&utm_medium=email&utm_campaign=bons-plans`
      const photo = l.photos?.[0]
      const prix = prixNuitValide(l.prix_nuit)
      const infos = [l.type_logement, l.ville, l.capacite ? `${l.capacite} pers.` : null].filter(Boolean).join(' · ')
      return `
      <a href="${lien}" style="display:block;text-decoration:none;color:#17162A;margin:0 0 20px;border:1px solid #E4E3EE;border-radius:14px;overflow:hidden;">
        ${photo ? `<img src="${echapper(photo)}" width="472" alt="" style="display:block;width:100%;height:auto;max-height:260px;object-fit:cover;border:0;">` : ''}
        <div style="padding:14px 16px;">
          <p style="margin:0 0 4px;font-size:17px;font-weight:700;line-height:1.3;">${echapper(l.titre || 'Location de vacances')}</p>
          <p style="margin:0 0 8px;font-size:14px;color:#6B6A80;">${echapper(infos)}</p>
          <p style="margin:0;font-size:15px;"><strong>${prix ? `À partir de ${prix} € la nuit` : 'Prix : contactez le propriétaire'}</strong> <span style="color:#3F22C9;font-weight:700;">· Voir le logement</span></p>
        </div>
      </a>`
    })
    .join('')
  const texteIntro = intro.trim()
    ? `<p style="margin:0 0 20px;">${echapper(intro.trim()).replace(/\n/g, '<br>')}</p>`
    : `<p style="margin:0 0 20px;">Voici notre sélection de la semaine, toujours en direct avec le propriétaire, sans commission.</p>`
  return gabarit(`
    <p style="margin:0 0 12px;font-size:22px;font-weight:700;">Les bons plans de la semaine</p>
    ${texteIntro}
    ${cartes}
    <p style="margin:8px 0 0;font-size:12px;color:#8A899C;">Vous recevez cet e-mail car vous êtes inscrit aux bons plans LocaDirect. <a href="${desinscription}" style="color:#8A899C;">Se désinscrire</a></p>`)
}

/** Dimanche à venir (ou aujourd'hui si on est dimanche avant 9 h), au format AAAA-MM-JJ, heure de Paris */
export function prochainDimanche(maintenant = new Date()): string {
  const paris = new Date(maintenant.toLocaleString('en-US', { timeZone: 'Europe/Paris' }))
  const jour = paris.getDay()
  const ecart = jour === 0 ? (paris.getHours() < 9 ? 0 : 7) : 7 - jour
  paris.setDate(paris.getDate() + ecart)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${paris.getFullYear()}-${p(paris.getMonth() + 1)}-${p(paris.getDate())}`
}

import type { Metadata } from 'next'
import Link from 'next/link'
import ArticleLayout, { articleStyles as s } from '@/components/article/ArticleLayout'

const SLUG = 'location-derniere-minute'
const TITRE = 'Location de vacances de dernière minute : comment trouver'
const CHAPEAU =
  'Partir dans une semaine sans payer le prix fort : où chercher, comment négocier avec le propriétaire et quels pièges éviter quand on réserve au dernier moment.'

export const metadata: Metadata = {
  title: { absolute: 'Location vacances dernière minute : trouver et négocier' },
  description:
    'Trouver une location de vacances de dernière minute en direct avec le propriétaire : où chercher, comment négocier le prix et éviter les arnaques.',
  alternates: { canonical: `https://www.loca-direct.fr/blog/${SLUG}` },
  openGraph: { type: 'article', title: TITRE, description: CHAPEAU, url: `https://www.loca-direct.fr/blog/${SLUG}`, publishedTime: '2026-12-09' },
}

const SECTIONS = [
  { id: 'pourquoi', titre: 'Pourquoi la dernière minute peut coûter moins cher' },
  { id: 'chercher', titre: 'Où et comment chercher' },
  { id: 'negocier', titre: 'Négocier sans froisser le propriétaire' },
  { id: 'pieges', titre: 'Les pièges de la précipitation' },
]

const FAQ = [
  {
    question: 'Combien de jours avant parle-t-on de dernière minute ?',
    reponse: 'En général, moins de deux semaines avant l’arrivée. Pour un propriétaire, une semaine libre à 8 jours de l’arrivée a de bonnes chances de rester vide.',
  },
  {
    question: 'Peut-on négocier le prix d’une location ?',
    reponse:
      'En direct, oui : c’est le propriétaire qui fixe son prix. Restez raisonnable et proposez plutôt un arrangement (une nuit offerte, un séjour plus long, une arrivée un autre jour).',
  },
]

const SOURCES = [
  { titre: 'DGCCRF — Location saisonnière : les règles à connaître', url: 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/location-saisonniere-les-regles-connaitre' },
]

export default function Article() {
  return (
    <ArticleLayout
      slug={SLUG}
      categorie="Conseils"
      titre={TITRE}
      chapeau={CHAPEAU}
      publie="2026-12-09"
      misAJour="2026-12-09"
      lecture="4 min"
      sections={SECTIONS}
      faq={FAQ}
      sources={SOURCES}
    >
      <p>
        Envie de partir la semaine prochaine ? La dernière minute a mauvaise réputation, mais elle réserve de vraies
        bonnes affaires, surtout quand on traite directement avec le propriétaire.
      </p>

      <h2 id="pourquoi">Pourquoi la dernière minute peut coûter moins cher</h2>
      <p>
        Une semaine non louée ne rapporte rien. À quelques jours de la date, beaucoup de propriétaires préfèrent baisser
        leur prix plutôt que de laisser leur logement vide. En direct, ils peuvent le faire librement, sans attendre
        qu’une plateforme ajuste ses tarifs.
      </p>

      <h2 id="chercher">Où et comment chercher</h2>
      <ul className={s.checklist}>
        <li><strong>Soyez souple sur le lieu</strong> : cherchez par région ou département plutôt que dans une seule ville.</li>
        <li><strong>Soyez souple sur les dates</strong> : un départ le dimanche ou le lundi est souvent plus facile à trouver.</li>
        <li><strong>Écrivez à plusieurs propriétaires</strong> en même temps, avec vos dates exactes et le nombre de personnes.</li>
        <li><strong>Inscrivez-vous aux alertes</strong> : les meilleures dernières minutes partent vite.</li>
      </ul>
      <p>
        Sur LocaDirect, nos <Link href="/bons-plans">bons plans du dimanche</Link> regroupent chaque semaine les nouveaux
        logements et les dates libérées à la dernière minute.
      </p>

      <h2 id="negocier">Négocier sans froisser le propriétaire</h2>
      <p>
        Présentez-vous, dites qui vous êtes et ce que vous cherchez, puis demandez simplement s’il a une marge sur le prix
        pour un départ si proche. Proposer de payer rapidement, ou de rester une nuit de plus, est souvent plus efficace
        que de demander une grosse remise.
      </p>

      <h2 id="pieges">Les pièges de la précipitation</h2>
      <p>
        La pression du temps est l’arme préférée des escrocs. Même pressé, gardez les bons réflexes : appel vidéo avec
        le propriétaire, adresse exacte, contrat écrit, et jamais de paiement par mandat ou par coupons. Notre guide{' '}
        <Link href="/blog/eviter-arnaques-location-saisonniere">éviter les arnaques</Link> détaille les signaux d’alerte.
      </p>

      <div className={s.cta}>
        <h2>Les dernières minutes, chaque dimanche</h2>
        <p>Recevez chaque dimanche matin les logements libres de la semaine, en direct avec le propriétaire.</p>
        <Link href="/bons-plans" className={s.ctaButton}>
          Recevoir les bons plans
        </Link>
      </div>
    </ArticleLayout>
  )
}

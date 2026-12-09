import type { Metadata } from 'next'
import Link from 'next/link'
import ArticleLayout, { articleStyles as s } from '@/components/article/ArticleLayout'

const SLUG = 'location-mobil-home-camping-proprietaire'
const TITRE = 'Louer un mobil-home au camping directement au propriétaire'
const CHAPEAU =
  'Prix, accès à la piscine, bracelet, ménage, taxe de séjour : comment bien louer un mobil-home appartenant à un particulier, et les points à vérifier avec lui avant de réserver.'

export const metadata: Metadata = {
  title: { absolute: 'Location mobil-home camping au propriétaire, sans commission' },
  description:
    'Louer un mobil-home de particulier dans un camping : prix, accès aux équipements, bracelets, frais à payer sur place et questions à poser avant de réserver.',
  alternates: { canonical: `https://www.loca-direct.fr/blog/${SLUG}` },
  openGraph: { type: 'article', title: TITRE, description: CHAPEAU, url: `https://www.loca-direct.fr/blog/${SLUG}`, publishedTime: '2026-12-09' },
}

const SECTIONS = [
  { id: 'principe', titre: 'Comment ça marche' },
  { id: 'avantages', titre: 'Pourquoi c’est souvent moins cher' },
  { id: 'verifier', titre: 'Ce qu’il faut vérifier avant de réserver' },
  { id: 'sur-place', titre: 'Les frais à payer sur place' },
]

const FAQ = [
  {
    question: 'A-t-on accès à la piscine du camping avec un mobil-home de particulier ?',
    reponse:
      'En général oui, mais cela dépend du règlement du camping. Certains demandent un bracelet ou une carte payante par personne. Demandez-le au propriétaire avant de réserver.',
  },
  {
    question: 'Qui fait l’état des lieux ?',
    reponse:
      'Le propriétaire ou une personne qu’il désigne, parfois l’accueil du camping. Convenez à l’avance de l’heure d’arrivée et de la remise des clés.',
  },
  {
    question: 'La taxe de séjour est-elle due dans un camping ?',
    reponse: 'Oui, pour chaque adulte et par nuit, au tarif fixé par la commune pour les campings. Elle est souvent à payer en plus.',
  },
]

const SOURCES = [
  { titre: 'Service-public.fr — Taxe de séjour sur les hébergements touristiques', url: 'https://entreprendre.service-public.gouv.fr/vosdroits/F743' },
  { titre: 'DGCCRF — Location saisonnière : les règles à connaître', url: 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/location-saisonniere-les-regles-connaitre' },
]

export default function Article() {
  return (
    <ArticleLayout
      slug={SLUG}
      categorie="Voyageurs"
      titre={TITRE}
      chapeau={CHAPEAU}
      publie="2026-12-09"
      misAJour="2026-12-09"
      lecture="5 min"
      sections={SECTIONS}
      faq={FAQ}
      sources={SOURCES}
    >
      <p>
        Beaucoup de mobil-homes installés dans les campings appartiennent à des particuliers. Ils les occupent une
        partie de l’année et les louent le reste du temps. Louer directement auprès d’eux permet souvent de profiter
        d’un camping 4 ou 5 étoiles pour un prix plus doux.
      </p>

      <h2 id="principe">Comment ça marche</h2>
      <p>
        Le propriétaire possède le mobil-home et loue un emplacement au camping. Vous réservez le mobil-home avec lui,
        et vous profitez du camping comme les autres vacanciers, selon son règlement intérieur. Le contrat de location
        se signe avec le propriétaire, pas avec le camping.
      </p>

      <h2 id="avantages">Pourquoi c’est souvent moins cher</h2>
      <ul className={s.checklist}>
        <li><strong>Pas de commission</strong> : en direct, le prix est celui du propriétaire.</li>
        <li><strong>Un équipement soigné</strong> : un propriétaire entretient souvent son mobil-home comme sa maison de vacances.</li>
        <li><strong>De la souplesse</strong> : durée, jour d’arrivée, animaux : tout se discute.</li>
      </ul>

      <h2 id="verifier">Ce qu’il faut vérifier avant de réserver</h2>
      <ul>
        <li>Le nom du camping et son classement, pour savoir à quoi vous aurez accès.</li>
        <li>L’accès aux équipements : piscine, toboggans, animations, club enfants.</li>
        <li>Le nombre de chambres, la terrasse, la climatisation, le linge fourni ou non.</li>
        <li>Les animaux : le camping et le propriétaire doivent tous les deux les accepter.</li>
        <li>La caution et le ménage de fin de séjour.</li>
      </ul>
      <div className={s.note}>
        <p>
          Demandez un contrat écrit. Notre guide <Link href="/blog/louer-en-securite">payer en sécurité</Link> rappelle
          les bons réflexes avant de verser un acompte.
        </p>
      </div>

      <h2 id="sur-place">Les frais à payer sur place</h2>
      <p>
        Avec un mobil-home de particulier, certains frais se règlent parfois directement au camping : bracelet d’accès
        aux piscines, taxe de séjour, voiture supplémentaire, visiteurs. Sur LocaDirect, le propriétaire peut les
        indiquer sur l’annonce, dans un encadré « à payer sur place », pour que vous connaissiez le vrai coût du séjour.
      </p>

      <div className={s.cta}>
        <h2>Des mobil-homes en direct</h2>
        <p>Des mobil-homes de particuliers dans des campings partout en France, sans commission.</p>
        <Link href="/logements" className={s.ctaButton}>
          Voir les logements
        </Link>
      </div>
    </ArticleLayout>
  )
}

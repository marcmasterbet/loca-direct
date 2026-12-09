import type { Metadata } from 'next'
import Link from 'next/link'
import ArticleLayout, { articleStyles as s } from '@/components/article/ArticleLayout'

const SLUG = 'location-ski-savoie-direct'
const TITRE = 'Location au ski en Savoie : louer en direct au propriétaire'
const CHAPEAU =
  'Tignes, La Rosière, Le Corbier, Saint-François-Longchamp : comment trouver un appartement ou un chalet au pied des pistes en traitant directement avec le propriétaire, et les questions à poser avant de réserver.'

export const metadata: Metadata = {
  title: { absolute: 'Location ski Savoie en direct avec le propriétaire' },
  description:
    'Louer au ski en Savoie sans commission : stations, distance aux pistes, casier à skis, ménage, taxe de séjour. Le guide pour réserver en direct.',
  alternates: { canonical: `https://www.loca-direct.fr/blog/${SLUG}` },
  openGraph: { type: 'article', title: TITRE, description: CHAPEAU, url: `https://www.loca-direct.fr/blog/${SLUG}`, publishedTime: '2026-12-09' },
}

const SECTIONS = [
  { id: 'pourquoi', titre: 'Pourquoi louer en direct pour le ski' },
  { id: 'stations', titre: 'Quatre stations savoyardes, quatre ambiances' },
  { id: 'questions', titre: 'Les questions à poser au propriétaire' },
  { id: 'dates', titre: 'Choisir ses dates et son budget' },
]

const FAQ = [
  {
    question: 'Les locations au ski se louent-elles à la semaine ?',
    reponse:
      'En haute saison, la plupart des propriétaires louent du samedi au samedi. Hors vacances scolaires, beaucoup acceptent les courts séjours ou les week-ends : en direct, il suffit de le demander.',
  },
  {
    question: 'Le forfait de ski est-il compris dans la location ?',
    reponse:
      'Non, le forfait s’achète à part, auprès du domaine skiable. Certains propriétaires peuvent vous indiquer les offres en ligne ou les tarifs préférentiels de la station.',
  },
  {
    question: 'Que veut dire « skis aux pieds » ?',
    reponse:
      'Que vous pouvez partir skier depuis le logement et y revenir sans prendre de navette. Demandez toujours au propriétaire la distance réelle jusqu’à la piste la plus proche, en mètres.',
  },
]

const SOURCES = [
  { titre: 'Savoie Mont Blanc — Les stations de ski', url: 'https://www.savoie-mont-blanc.com/' },
  { titre: 'Service-public.fr — Location de vacances : les règles', url: 'https://www.service-public.gouv.fr/particuliers/actualites/A15832' },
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
      lecture="6 min"
      sections={SECTIONS}
      faq={FAQ}
      sources={SOURCES}
    >
      <p>
        Une semaine au ski coûte cher : forfaits, matériel, cours, repas. Le logement est souvent le plus gros poste,
        et c’est aussi celui sur lequel vous pouvez économiser le plus en traitant directement avec le propriétaire.
      </p>

      <h2 id="pourquoi">Pourquoi louer en direct pour le ski</h2>
      <p>
        Sur les grandes plateformes, des frais de service s’ajoutent au prix de la nuit. En direct, vous payez le prix
        fixé par le propriétaire, rien de plus. Et vous pouvez lui parler avant de réserver : c’est précieux à la
        montagne, où quelques détails changent tout.
      </p>
      <ul className={s.checklist}>
        <li><strong>La vraie distance aux pistes</strong>, pas « proche des pistes ».</li>
        <li><strong>Le casier à skis</strong> et l’endroit pour faire sécher les chaussures.</li>
        <li><strong>Le parking</strong> : couvert, extérieur, payant ou gratuit, chaînes nécessaires ou non.</li>
        <li><strong>Les dates souples</strong> : un propriétaire peut accepter une arrivée le dimanche ou un séjour de cinq nuits.</li>
      </ul>

      <h2 id="stations">Quatre stations savoyardes, quatre ambiances</h2>
      <p>
        <strong>Tignes</strong> forme avec Val d’Isère le domaine de l’Espace Killy. Station d’altitude, elle convient
        aux skieurs qui veulent de la neige tard dans la saison et beaucoup de pistes.
      </p>
      <p>
        <strong>La Rosière</strong>, en Haute-Tarentaise, est reliée à La Thuile, en Italie : on peut passer la frontière
        skis aux pieds. Ses pistes sont exposées au soleil, et la station garde une taille humaine.
      </p>
      <p>
        <strong>Le Corbier</strong>, en Maurienne, fait partie du domaine des Sybelles. Ses résidences au pied des pistes en
        font une station pratique pour les familles, avec des prix souvent plus doux qu’en Tarentaise.
      </p>
      <p>
        <strong>Saint-François-Longchamp</strong> est reliée à Valmorel, au sein du Grand Domaine. Ambiance village,
        pistes variées : une bonne option pour un séjour familial au calme.
      </p>
      <p>
        Retrouvez les logements disponibles dans le département sur notre page{' '}
        <Link href="/location-vacances/departement/savoie">location vacances en Savoie</Link>.
      </p>

      <h2 id="questions">Les questions à poser au propriétaire</h2>
      <ul>
        <li>Combien de couchages réels, et dans quelles pièces ? Un « 6 personnes » peut cacher un canapé-lit dans le séjour.</li>
        <li>Le linge de lit et de toilette est-il fourni, ou faut-il l’apporter ?</li>
        <li>Le ménage de fin de séjour est-il inclus, en option, ou à faire vous-même ?</li>
        <li>La taxe de séjour est-elle comprise dans le prix ou à régler en plus ?</li>
        <li>Quel dépôt de garantie, et quand est-il rendu ?</li>
      </ul>
      <div className={s.note}>
        <p>
          Demandez toujours un contrat écrit qui reprend les dates, le prix et ces conditions. Notre guide{' '}
          <Link href="/blog/louer-en-securite">payer en sécurité</Link> détaille les bons réflexes.
        </p>
      </div>

      <h2 id="dates">Choisir ses dates et son budget</h2>
      <p>
        Les semaines des vacances scolaires de février partent les premières et au prix fort. Si vous êtes libre, les
        semaines de janvier et de mars offrent souvent de la neige, moins de monde sur les pistes et des loyers plus bas.
        Les propriétaires qui ont une semaine libre à la dernière minute baissent parfois leur prix : c’est le moment
        de les contacter.
      </p>

      <div className={s.cta}>
        <h2>Les bons plans ski, chaque dimanche</h2>
        <p>Les nouveaux logements et les dernières minutes à la montagne, directement dans votre boîte e-mail.</p>
        <Link href="/bons-plans" className={s.ctaButton}>
          Recevoir les bons plans
        </Link>
      </div>
    </ArticleLayout>
  )
}

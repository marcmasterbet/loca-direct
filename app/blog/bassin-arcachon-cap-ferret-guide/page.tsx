import type { Metadata } from 'next'
import Link from 'next/link'
import ArticleLayout, { articleStyles as s } from '@/components/article/ArticleLayout'

const SLUG = 'bassin-arcachon-cap-ferret-guide'
const TITRE = 'Bassin d’Arcachon et Cap Ferret : le guide pour vos vacances'
const CHAPEAU =
  'Dune du Pilat, villages ostréicoles, plages océanes et pistes cyclables : que faire autour du Bassin d’Arcachon, et où loger pour en profiter.'

export const metadata: Metadata = {
  title: { absolute: 'Bassin d’Arcachon et Cap Ferret : guide vacances' },
  description:
    'Que faire au Bassin d’Arcachon et au Cap Ferret : dune du Pilat, villages ostréicoles, plages, vélo. Et où louer en direct avec le propriétaire.',
  alternates: { canonical: `https://www.loca-direct.fr/blog/${SLUG}` },
  openGraph: { type: 'article', title: TITRE, description: CHAPEAU, url: `https://www.loca-direct.fr/blog/${SLUG}`, publishedTime: '2026-12-09' },
}

const SECTIONS = [
  { id: 'dune', titre: 'La dune du Pilat' },
  { id: 'cap-ferret', titre: 'La presqu’île du Cap Ferret' },
  { id: 'huitres', titre: 'Les villages ostréicoles' },
  { id: 'velo', titre: 'Le Bassin à vélo' },
  { id: 'loger', titre: 'Où loger' },
]

const FAQ = [
  {
    question: 'Quelle est la meilleure période pour le Bassin d’Arcachon ?',
    reponse:
      'Juin et septembre offrent un temps souvent agréable, moins de monde et des loyers plus doux qu’en juillet et août. Hors saison, le Bassin reste très beau pour le vélo et les huîtres.',
  },
  {
    question: 'Peut-on se baigner côté Bassin et côté océan ?',
    reponse:
      'Oui. Côté Bassin, l’eau est calme, idéale avec des enfants. Côté océan, les vagues sont fortes : baignez-vous uniquement dans les zones surveillées.',
  },
  {
    question: 'Comment aller d’Arcachon au Cap Ferret ?',
    reponse: 'Par la route, en contournant le Bassin, ou en bateau : des navettes relient Arcachon à la pointe du Cap Ferret.',
  },
]

const SOURCES = [
  { titre: 'Office de tourisme Bassin d’Arcachon', url: 'https://www.bassin-arcachon.com/' },
  { titre: 'Grand Site de France Dune du Pilat', url: 'https://www.ladunedupilat.com/' },
]

export default function Article() {
  return (
    <ArticleLayout
      slug={SLUG}
      categorie="Guides régionaux"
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
        Entre l’océan et une baie protégée, le Bassin d’Arcachon offre deux mers en une : les vagues de la côte
        atlantique d’un côté, l’eau calme et les parcs à huîtres de l’autre. Une destination idéale en famille, à vélo
        ou pour un long week-end.
      </p>

      <h2 id="dune">La dune du Pilat</h2>
      <p>
        Plus haute dune d’Europe, la dune du Pilat domine l’entrée du Bassin. La montée se fait à pied, par le sable ou
        par un escalier installé en saison. Au sommet, la vue s’étend sur le banc d’Arguin, l’océan et la forêt des
        Landes. Venez tôt le matin ou en fin de journée pour éviter la chaleur et la foule.
      </p>

      <h2 id="cap-ferret">La presqu’île du Cap Ferret</h2>
      <p>
        Longue bande de sable entre océan et Bassin, la presqu’île aligne des villages aux cabanes colorées. Montez au
        phare pour la vue, puis traversez vers les plages océanes. À la pointe, le banc de sable fait face à la dune du
        Pilat.
      </p>

      <h2 id="huitres">Les villages ostréicoles</h2>
      <p>
        Le Bassin est l’un des grands lieux de production d’huîtres en France. Dans les villages de L’Herbe, du Canon
        ou de Gujan-Mestras, les cabanes de dégustation servent les huîtres juste sorties de l’eau, avec un verre de
        vin blanc. Au large, les cabanes tchanquées, perchées sur pilotis près de l’île aux Oiseaux, se voient en
        bateau.
      </p>

      <h2 id="velo">Le Bassin à vélo</h2>
      <p>
        Des pistes cyclables font presque le tour du Bassin, à plat et souvent à l’ombre des pins. Andernos-les-Bains,
        Lège-Cap-Ferret, Arès : chaque village se rejoint facilement à vélo. Une bonne façon de laisser la voiture au
        garage pendant tout le séjour.
      </p>

      <h2 id="loger">Où loger</h2>
      <ul>
        <li><strong>Lège-Cap-Ferret</strong> : pour l’océan, les villages et l’ambiance presqu’île.</li>
        <li><strong>Andernos-les-Bains</strong> : côté Bassin, calme, plages familiales et jetée.</li>
        <li><strong>Arcachon et La Teste</strong> : pour la ville, la dune et les navettes en bateau.</li>
      </ul>
      <p>
        Consultez les logements disponibles sur la page{' '}
        <Link href="/location-vacances/departement/gironde">location vacances en Gironde</Link>, en direct avec les
        propriétaires.
      </p>

      <div className={s.cta}>
        <h2>Votre location sur le Bassin</h2>
        <p>Maisons, appartements et mobil-homes autour du Bassin d’Arcachon, sans commission.</p>
        <Link href="/location-vacances/departement/gironde" className={s.ctaButton}>
          Voir les logements en Gironde
        </Link>
      </div>
    </ArticleLayout>
  )
}

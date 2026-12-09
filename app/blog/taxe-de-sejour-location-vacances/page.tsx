import type { Metadata } from 'next'
import Link from 'next/link'
import ArticleLayout, { articleStyles as s } from '@/components/article/ArticleLayout'

const SLUG = 'taxe-de-sejour-location-vacances'
const TITRE = 'Taxe de séjour en location de vacances : qui paie, combien ?'
const CHAPEAU =
  'Montant par personne et par nuit, exonérations, meublé classé ou non classé, taxes additionnelles : tout ce que voyageurs et propriétaires doivent savoir sur la taxe de séjour.'

export const metadata: Metadata = {
  title: { absolute: 'Taxe de séjour location vacances : qui paie et combien' },
  description:
    'La taxe de séjour se paie par personne majeure et par nuit. Montant selon le classement du meublé, exonérations, taxes additionnelles : le guide simple.',
  alternates: { canonical: `https://www.loca-direct.fr/blog/${SLUG}` },
  openGraph: { type: 'article', title: TITRE, description: CHAPEAU, url: `https://www.loca-direct.fr/blog/${SLUG}`, publishedTime: '2026-12-09' },
}

const SECTIONS = [
  { id: 'principe', titre: 'Le principe : une taxe par personne et par nuit' },
  { id: 'montant', titre: 'Combien : meublé classé ou non classé' },
  { id: 'additionnelles', titre: 'Les taxes additionnelles' },
  { id: 'voyageur', titre: 'Côté voyageur : comprendre l’annonce' },
  { id: 'proprietaire', titre: 'Côté propriétaire : collecter et reverser' },
]

const FAQ = [
  {
    question: 'Les enfants paient-ils la taxe de séjour ?',
    reponse: 'Non. Les personnes de moins de 18 ans en sont exonérées. Seuls les adultes la paient.',
  },
  {
    question: 'La taxe de séjour peut-elle être incluse dans le prix ?',
    reponse:
      'Oui, si le propriétaire le précise. Sinon, elle s’ajoute au prix. L’annonce et le contrat doivent dire clairement ce qu’il en est.',
  },
  {
    question: 'La taxe de séjour change-t-elle en 2027 ?',
    reponse:
      'Les barèmes sont revalorisés chaque année et chaque commune fixe ses tarifs. Le projet de loi de finances pour 2027 discute aussi d’une nouvelle taxe additionnelle régionale. Vérifiez les tarifs auprès de la mairie ou de l’office de tourisme de votre commune.',
  },
]

const SOURCES = [
  { titre: 'Service-public.fr — Taxe de séjour sur les hébergements touristiques', url: 'https://entreprendre.service-public.gouv.fr/vosdroits/F743' },
  { titre: 'Economie.gouv.fr — Taxe de séjour : les tarifs', url: 'https://www.economie.gouv.fr/particuliers/taxe-sejour-tarifs' },
  { titre: 'Collectivités locales — Taxe de séjour (barèmes et taxes additionnelles)', url: 'https://www.collectivites-locales.gouv.fr/taxe-de-sejour' },
  { titre: 'L’Écho touristique (4 décembre 2026) — Taxe de séjour : la surtaxe régionale votée au Sénat dans le PLF 2027', url: 'https://www.lechotouristique.com/france/taxe-de-sejour-les-professionnels-demandent-le-retrait-d-une-surtaxe-de-30' },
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
      lecture="6 min"
      sections={SECTIONS}
      faq={FAQ}
      sources={SOURCES}
    >
      <p>
        La taxe de séjour est l’une des lignes qui surprennent le plus au moment de payer une location de vacances.
        Elle est pourtant simple à comprendre : c’est la commune qui la fixe, le voyageur qui la paie, et le
        propriétaire qui la collecte.
      </p>

      <h2 id="principe">Le principe : une taxe par personne et par nuit</h2>
      <p>
        La taxe de séjour finance l’accueil touristique de la commune. Elle concerne les meublés de tourisme, les
        chambres d’hôtes, les campings, les hôtels. Elle se calcule <strong>par personne majeure et par nuit</strong> :
        une famille de deux adultes et deux enfants paie donc pour deux personnes.
      </p>
      <p>
        Chaque commune, ou communauté de communes, décide si elle l’applique, sur quelle période de l’année, et à
        quel tarif, dans les limites d’un barème national revalorisé chaque année.
      </p>

      <h2 id="montant">Combien : meublé classé ou non classé</h2>
      <p>
        <strong>Meublé classé</strong> (de 1 à 5 étoiles) : un tarif fixe par personne et par nuit, qui dépend du nombre
        d’étoiles. Il reste en général de quelques dizaines de centimes à quelques euros.
      </p>
      <p>
        <strong>Meublé non classé</strong> : la commune applique un pourcentage du prix de la nuit par personne, entre
        1 % et 5 %, avec un plafond. Exemple : pour une nuit à 100 € pour 4 adultes, le coût par personne est de 25 €.
        Avec un taux de 5 %, la taxe est de 1,25 € par adulte et par nuit, avant les taxes additionnelles.
      </p>
      <div className={s.note}>
        <p>
          Faire classer son meublé remplace ce pourcentage par un tarif fixe, souvent plus avantageux pour les
          voyageurs, et rassure sur la qualité du logement.
        </p>
      </div>

      <h2 id="additionnelles">Les taxes additionnelles</h2>
      <ul>
        <li>Le département peut ajouter <strong>10 %</strong> à la taxe communale.</li>
        <li>En Île-de-France, une taxe additionnelle de <strong>200 %</strong> finance les transports, en plus d’autres taxes régionales.</li>
        <li>Le projet de loi de finances pour 2027 prévoit de permettre à d’autres régions d’ajouter leur propre taxe. Ce n’est pas encore définitif.</li>
      </ul>

      <h2 id="voyageur">Côté voyageur : comprendre l’annonce</h2>
      <p>
        Sur LocaDirect, quand le propriétaire l’indique, l’annonce précise sous le prix : « taxe de séjour en
        supplément, selon le nombre d’adultes ». Demandez-lui le montant exact par adulte et par nuit avant de
        réserver, et vérifiez qu’il figure dans le contrat.
      </p>

      <h2 id="proprietaire">Côté propriétaire : collecter et reverser</h2>
      <p>
        Le propriétaire collecte la taxe auprès des voyageurs et la reverse à la commune, aux dates qu’elle fixe. Il
        doit la distinguer de son loyer : la taxe n’est pas un revenu. Renseignez-vous auprès de votre mairie ou de
        l’office de tourisme pour connaître le tarif applicable et la plateforme de déclaration.
      </p>

      <div className={s.cta}>
        <h2>Vous louez un logement ?</h2>
        <p>Publiez votre annonce gratuitement et indiquez si la taxe de séjour est en supplément : les voyageurs le voient sous le prix.</p>
        <Link href="/publier" className={s.ctaButton}>
          Publier mon annonce
        </Link>
      </div>
    </ArticleLayout>
  )
}

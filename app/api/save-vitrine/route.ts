import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { bouton, gabarit } from '@/lib/emails'
import { champsMedias, colonneAbsente } from '@/lib/medias-serveur'
import { getSessionUserId, escapeHtml } from '@/lib/session'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const resend = new Resend(process.env.RESEND_API_KEY)
const ADMIN_EMAIL = 'marc.masterbet@gmail.com'

export async function POST(req: Request) {
  try {
    const userId = await getSessionUserId()
    if (!userId) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })

    const data = await req.json()

    if (!data.titre || !data.ville || !data.prix_nuit || !data.whatsapp) {
      return NextResponse.json({ error: 'Champs obligatoires manquants' }, { status: 400 })
    }
    if (!data.photos || data.photos.length === 0) {
      return NextResponse.json({ error: 'Au moins 1 photo est requise' }, { status: 400 })
    }

    const champs = {
        user_id: userId,
        titre: data.titre,
        numero_enregistrement: data.numero_enregistrement || null,
        description_courte: data.description_courte,
        description_longue: data.description_longue,
        type_logement: data.type_logement,
        pays: data.pays || 'France',
        region: data.region || null,
        ville: data.ville,
        code_postal: data.code_postal,
        quartier: data.quartier,
        surface: parseInt(data.surface) || null,
        nb_pieces: parseInt(data.nb_pieces) || null,
        nb_chambres: parseInt(data.nb_chambres) || null,
        capacite: parseInt(data.capacite) || null,
        etage: data.etage ? parseInt(data.etage) : null,
        prix_nuit: parseFloat(data.prix_nuit),
        prix_semaine: data.prix_semaine ? parseFloat(data.prix_semaine) : null,
        prix_mois: data.prix_mois ? parseFloat(data.prix_mois) : null,
        caution: data.caution ? parseFloat(data.caution) : null,
        charges_incluses: !!data.charges_incluses,
        taxe_sejour: !!data.taxe_sejour,
        menage_inclus: !!data.menage_inclus,
        disponible_du: data.disponible_du || null,
        type_location: data.type_location,
        duree_min: data.duree_min,
        equipements: data.equipements || [],
        regles: {
          texte: data.regles,
          animaux: data.animaux,
          fumeurs: data.fumeurs,
          fetes: data.fetes,
          enfants: data.enfants,
          heure_arrivee: data.heure_arrivee,
          heure_depart: data.heure_depart,
        },
        whatsapp: data.whatsapp,
        site_web: data.site_web || null,
        photos: data.photos,
        statut: 'en_attente',
      }
    const envoyer = (valeurs: Record<string, unknown>) =>
      supabase
        .from('vitrines')
        .insert(valeurs)
        .select()
        .single()
    const medias = champsMedias(data)
    let { data: vitrine, error } = await envoyer({ ...champs, ...medias })
    // Si une colonne optionnelle manque encore en base, on réessaie sans elle :
    // d'abord sans la déclaration professionnelle, puis sans vidéo / visite 3D
    if (colonneAbsente(error) && 'est_professionnel' in medias) {
      const { est_professionnel: _pro, ...sansPro } = medias
      void _pro
      ;({ data: vitrine, error } = await envoyer({ ...champs, ...sansPro }))
    }
    if (colonneAbsente(error)) ({ data: vitrine, error } = await envoyer(champs))

    if (error) {
      console.error('Erreur création vitrine:', error)
      return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
    }

    try {
      await resend.emails.send({
        from: 'LocaDirect <bienvenue@loca-direct.fr>',
        to: ADMIN_EMAIL,
        subject: `🏠 Nouvelle annonce à valider : ${String(vitrine.titre).replace(/[\r\n]/g, ' ').slice(0, 150)}`,
        html: gabarit(`
          <p style="margin:0 0 12px;font-size:22px;font-weight:700;">Nouvelle annonce à valider</p>
          <p style="margin:0 0 16px;"><strong>${escapeHtml(vitrine.titre)}</strong><br>${escapeHtml(vitrine.ville)}${vitrine.region ? `, ${escapeHtml(vitrine.region)}` : ''} · ${escapeHtml(vitrine.pays || 'France')} · ${escapeHtml(vitrine.prix_nuit)}&nbsp;€/nuit · ${escapeHtml(vitrine.type_logement)}</p>
          ${bouton('https://www.loca-direct.fr/admin/dashboard', 'Voir et valider l’annonce')}`),
      })
    } catch (e) {
      console.error('Erreur envoi email notification admin:', e)
    }

    return NextResponse.json({ success: true, vitrine })
  } catch (e) {
    console.error('Erreur save-vitrine:', e)
    return NextResponse.json({ error: 'Une erreur est survenue' }, { status: 500 })
  }
}

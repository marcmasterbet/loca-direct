import { NextResponse, type NextRequest } from 'next/server'
import { enregistrerEvenement } from '@/lib/evenements'

// Vue d'une fiche logement, envoyée une fois par visite depuis la page (voir VitrineClient).
//   POST /api/vue?logement=<id>&ref=<page d'où vient le visiteur>
export async function POST(request: NextRequest) {
  const logement = request.nextUrl.searchParams.get('logement')
  if (logement) await enregistrerEvenement(request.headers, 'logement', logement, 'vue', request.nextUrl.searchParams.get('ref') || '')
  return new NextResponse(null, { status: 204, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
}

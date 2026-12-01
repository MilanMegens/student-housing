import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import ReviewItem from '../components/ReviewItem'
import Sterren from '../components/Sterren'
import { formatScore } from '../components/score'
import type { HuisDetail, Review } from '../types'

export const Route = createFileRoute('/reviews/$huisId')({
  loader: async ({ params }) => {
    const res = await fetch(`/api/reviews/${params.huisId}`)
    if (res.status === 404) throw notFound()
    if (!res.ok) throw new Error('Kon de reviews niet ophalen')
    return (await res.json()) as { huis: HuisDetail; reviews: Review[] }
  },
  notFoundComponent: () => (
    <div className="p-8 flex flex-col gap-4">
      <TerugLink />
      <p className="text-grijsblauw">Deze locatie bestaat niet.</p>
    </div>
  ),
  component: ReviewDetail,
})

function TerugLink() {
  return (
    <Link to="/reviews" className="inline-flex items-center gap-2 font-semibold text-donkerblauw hover:text-oranje transition">
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      Terug naar reviews
    </Link>
  )
}

function Kaart({ icoon, waarde, label, oranje = false }: { icoon: ReactNode; waarde: string; label: string; oranje?: boolean }) {
  return (
    <div className="bg-white rounded-2xl border border-[#dce4ee] p-5 flex items-center gap-4">
      <span
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${
          oranje ? 'bg-[#FFF0E0] text-oranje' : 'bg-lichtblauw text-blauw'
        }`}
      >
        {icoon}
      </span>
      <div>
        <p className="font-heading text-2xl font-bold text-donkerblauw">{waarde}</p>
        <p className="text-sm text-grijsblauw">{label}</p>
      </div>
    </div>
  )
}

const icoonProps = {
  viewBox: '0 0 24 24',
  className: 'w-6 h-6',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

function ReviewDetail() {
  const { huis, reviews } = Route.useLoaderData()

  const metSterren = reviews.filter((r) => r.sterren !== null)
  const gemiddelde = metSterren.length
    ? metSterren.reduce((som, r) => som + Number(r.sterren), 0) / metSterren.length
    : null

  return (
    <div className="p-8 flex flex-col gap-6">
      <div>
        <TerugLink />
        <p className="mt-6 text-xs font-bold tracking-widest uppercase text-donkerblauw">{huis.stad}</p>
        <h1 className="font-heading text-4xl font-bold text-donkerblauw mt-1">{huis.adres}</h1>
        <p className="mt-2 text-grijsblauw">Reviews en informatie voor deze locatie</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Kaart
          waarde={String(huis.kamers_beschikbaar ?? '-')}
          label="Kamers beschikbaar"
          icoon={
            <svg {...icoonProps}>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
            </svg>
          }
        />
        <Kaart
          waarde={huis.vierkante_meters !== null ? `${huis.vierkante_meters} m²` : '-'}
          label="Woonoppervlak"
          icoon={
            <svg {...icoonProps}>
              <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" />
              <path d="M14 9h5a1 1 0 0 1 1 1v11" />
              <path d="M3 21h18M8 8h2M8 12h2M8 16h2" />
            </svg>
          }
        />
        <Kaart
          oranje
          waarde={huis.prijs_per_kamer !== null ? `€${huis.prijs_per_kamer}` : '-'}
          label="Huur per kamer"
          icoon={
            <svg {...icoonProps}>
              <circle cx="12" cy="12" r="9" />
              <path d="M15 9.5a3.5 3.5 0 1 0 0 5M7.5 11h5M7.5 13h5" />
            </svg>
          }
        />
      </div>

      <div className="bg-white rounded-2xl border border-[#dce4ee] p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-donkerblauw">Ervaringen</p>
            <h2 className="font-heading text-xl text-donkerblauw mt-1">Reviews</h2>
          </div>
          {gemiddelde !== null && (
            <div className="flex items-center gap-3">
              <Sterren score={gemiddelde} />
              <span className="font-bold text-donkerblauw">{formatScore(gemiddelde)}</span>
            </div>
          )}
        </div>

        {reviews.length === 0 ? (
          <p className="border-t border-[#dce4ee] pt-4 text-grijsblauw">Nog geen reviews voor deze locatie.</p>
        ) : (
          reviews.map((review, i) => <ReviewItem key={review.review_id} review={review} standaardOpen={i === 0} />)
        )}
      </div>
    </div>
  )
}
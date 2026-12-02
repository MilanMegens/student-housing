import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import ReviewVerzoekModal from '../components/ReviewVerzoekModal'
import Sterren from '../components/Sterren'
import { formatScore } from '../components/score'
import type { Locatie, Ontvanger } from '../types'

export const Route = createFileRoute('/reviews/')({
  loader: async () => {
    const [locaties, ontvangers] = await Promise.all([
      fetch('/api/reviews/locaties').then((r) => r.json() as Promise<Locatie[]>),
      fetch('/api/review-verzoek/ontvangers').then((r) => r.json() as Promise<Ontvanger[]>),
    ])
    return { locaties, ontvangers }
  },
  component: Reviews,
})

function Reviews() {
  const { locaties, ontvangers } = Route.useLoaderData()
  const [verzoekOpen, setVerzoekOpen] = useState(false)

  return (
    <div className="p-8 flex flex-col gap-6">
      <div className="">
          <div className="text-xs text-donkerblauw font-extrabold tracking-widest">DUURZAAMHEID</div>
          <div className="text-3xl mt-[6px] mx-0 mb-[7px]">Energie & gas</div>
          <div className="text-xs text-zinc-500">Bekijk het energie- en gasverbruik per periode en per huis.</div>
      </div>
      <div className="flex justify-start">
        <button
          onClick={() => setVerzoekOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-blauw px-5 py-3 font-semibold text-white hover:bg-donkerblauw transition"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="M3 7l9 6 9-6" />
          </svg>
          Review vragen
        </button>
      </div>

      {verzoekOpen && (
        <ReviewVerzoekModal locaties={locaties} ontvangers={ontvangers} onSluit={() => setVerzoekOpen(false)} />
      )}

      <div className="bg-white rounded-2xl border border-[#dce4ee] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-lichtblauw/60">
            <tr className="text-xs font-bold tracking-widest uppercase text-grijsblauw">
              <th className="px-8 py-5">Stad</th>
              <th className="px-8 py-5">Adres</th>
              <th className="px-8 py-5">Beoordeling</th>
              <th className="px-8 py-5"><span className="sr-only">Acties</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dce4ee]">
            {locaties.map((locatie) => (
              <tr key={locatie.huis_id} className="hover:bg-lichtblauw/30 transition">
                <td className="px-8 py-5">
                  <div className="flex items-center gap-4">
                    <span className="w-11 h-11 rounded-xl bg-lichtblauw flex items-center justify-center text-blauw">
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" />
                        <path d="M14 9h5a1 1 0 0 1 1 1v11" />
                        <path d="M3 21h18M8 8h2M8 12h2M8 16h2M17 13h0M17 17h0" />
                      </svg>
                    </span>
                    <span className="font-semibold text-donkerblauw">{locatie.stad}</span>
                  </div>
                </td>
                <td className="px-8 py-5 text-grijsblauw">{locatie.adres}</td>
                <td className="px-8 py-5">
                  {locatie.gemiddelde === null ? (
                    <span className="text-sm text-grijsblauw">Nog geen reviews</span>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Sterren score={Number(locatie.gemiddelde)} />
                      <span className="text-sm font-bold text-donkerblauw">
                        {formatScore(Number(locatie.gemiddelde))}
                      </span>
                    </div>
                  )}
                </td>
                <td className="px-8 py-5 text-right">
                  <Link
                    to="/reviews/$huisId"
                    params={{ huisId: String(locatie.huis_id) }}
                    className="inline-flex items-center gap-2 font-semibold text-donkerblauw hover:text-oranje transition"
                  >
                    Bekijk
                    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
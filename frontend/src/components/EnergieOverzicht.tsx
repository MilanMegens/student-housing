import { useState } from 'react'
import EnergieGrafiek from './EnergieGrafiek'
import Knop from './Knop'
import type { Maand, Punt, Soort } from '../types'

const maanden = ['Jan', 'Feb', 'Mrt', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec']

export default function EnergieOverzicht({ data }: { data: Maand[] }) {
  const [periode, setPeriode] = useState<'maand' | 'jaar'>('maand')
  const [soort, setSoort] = useState<Soort>('alles')

  // Alle jaren met data, oud naar nieuw
  const jaren = [...new Set(data.map((rij) => rij.jaar))].sort((a, b) => a - b)
  // Voor de jaarweergave alleen jaren met 12 maanden, anders lijkt een lopend jaar te laag
  const volledigeJaren = jaren.filter((jaar) => data.filter((rij) => rij.jaar === jaar).length === 12)

  // In de maandweergave begin je bij het nieuwste jaar, ook als dat nog niet af is
  const [jaar, setJaar] = useState(jaren[jaren.length - 1])
  const index = jaren.indexOf(jaar)

  const perMaand: Punt[] = data
    .filter((rij) => rij.jaar === jaar)
    .sort((a, b) => a.maand - b.maand)
    .map((rij) => ({
      label: maanden[rij.maand - 1],
      elektriciteit: Number(rij.elektriciteit),
      gas: Number(rij.gas),
    }))

  const perJaar: Punt[] = volledigeJaren.map((j) => {
    const rijen = data.filter((rij) => rij.jaar === j)
    return {
      label: String(j),
      elektriciteit: rijen.reduce((som, rij) => som + Number(rij.elektriciteit), 0),
      gas: rijen.reduce((som, rij) => som + Number(rij.gas), 0),
    }
  })

  const punten = periode === 'maand' ? perMaand : perJaar

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-3">
        <div className="flex gap-1 p-1 rounded-xl bg-[#E6EBEF]">
          <Knop actief={periode === 'maand'} onClick={() => setPeriode('maand')}>Maand</Knop>
          <Knop actief={periode === 'jaar'} onClick={() => setPeriode('jaar')}>Jaar</Knop>
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-[#E6EBEF]">
          <Knop actief={soort === 'alles'} onClick={() => setSoort('alles')}>Alles</Knop>
          <Knop actief={soort === 'energie'} onClick={() => setSoort('energie')}>Energie</Knop>
          <Knop actief={soort === 'gas'} onClick={() => setSoort('gas')}>Gas</Knop>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#dce4ee] p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            {periode === 'maand' ? (
              <JaarKiezer
                jaar={jaar}
                vorige={index > 0 ? () => setJaar(jaren[index - 1]) : undefined}
                volgende={index < jaren.length - 1 ? () => setJaar(jaren[index + 1]) : undefined}
              />
            ) : (
              <p className="text-xs font-bold tracking-widest uppercase text-donkerblauw">Jaaroverzicht</p>
            )}
            <h2 className="font-heading text-xl text-donkerblauw mt-1">Totaal verbruik</h2>
          </div>
          <div className="flex gap-4 text-sm text-grijsblauw">
            {soort !== 'gas' && (
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blauw" /> Energie (kWh)
              </span>
            )}
            {soort !== 'energie' && (
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-oranje" /> Gas (m³)
              </span>
            )}
          </div>
        </div>
        <div className="h-[400px]">
          <EnergieGrafiek punten={punten} soort={soort} />
        </div>
      </div>
    </div>
  )
}

// "‹ MAANDOVERZICHT 2026 ›" met pijltjes om van jaar te wisselen
export function JaarKiezer({ jaar, vorige, volgende }: { jaar: number; vorige?: () => void; volgende?: () => void }) {
  const pijl = 'w-6 h-6 rounded-md flex items-center justify-center text-donkerblauw hover:bg-lichtblauw disabled:opacity-30 disabled:hover:bg-transparent'
  return (
    <div className="flex items-center gap-1 -ml-1">
      <button onClick={vorige} disabled={!vorige} aria-label="Vorig jaar" className={pijl}>
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </button>
      <p className="text-xs font-bold tracking-widest uppercase text-donkerblauw">Maandoverzicht {jaar}</p>
      <button onClick={volgende} disabled={!volgende} aria-label="Volgend jaar" className={pijl}>
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
    </div>
  )
}
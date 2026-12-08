import { createFileRoute } from '@tanstack/react-router'
import { useState, type FormEvent, type ReactNode } from 'react'
import SterrenKiezer from '../components/SterrenKiezer'
import logo from '../assets/logo.png'

const MAX_TEKST = 255

type Gegevens = { voornaam: string | null; stad: string; adres: string }
type Resultaat = { status: 'ok'; gegevens: Gegevens } | { status: 'fout'; melding: string }

export const Route = createFileRoute('/review/$token')({
  validateSearch: (search: Record<string, unknown>): { sterren?: number } => {
    const n = Number(search.sterren)
    return Number.isInteger(n) && n >= 1 && n <= 5 ? { sterren: n } : {}
  },
  loader: async ({ params }): Promise<Resultaat> => {
    const res = await fetch(`/api/review/${params.token}`)
    const data = await res.json().catch(() => ({}))
    if (!res.ok) return { status: 'fout', melding: data.fout ?? 'Deze link is niet geldig' }
    return { status: 'ok', gegevens: data }
  },
  component: ReviewPlaatsen,
})

function Kaart({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F3F6FA] flex items-start sm:items-center justify-center p-4 py-10">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-[#dce4ee] overflow-hidden">
        <div className="px-6 sm:px-8 py-5 sm:py-6 border-b-[3px] border-oranje">
          <img src={logo} alt="Student Housing BV" className="w-44" />
        </div>
        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </div>
  )
}

function ReviewPlaatsen() {
  const resultaat = Route.useLoaderData()
  const { token } = Route.useParams()
  const { sterren: uitMail } = Route.useSearch()

  const [sterren, setSterren] = useState(uitMail ?? 0)
  const [positief, setPositief] = useState('')
  const [negatief, setNegatief] = useState('')
  const [fout, setFout] = useState('')
  const [bezig, setBezig] = useState(false)
  const [klaar, setKlaar] = useState(false)

  if (resultaat.status === 'fout') {
    return (
      <Kaart>
        <h1 className="font-heading text-2xl font-bold text-donkerblauw">{resultaat.melding}</h1>
        <p className="mt-3 text-grijsblauw">
          Heb je vragen over je review? Neem dan contact op met Student Housing BV.
        </p>
      </Kaart>
    )
  }

  if (klaar) {
    return (
      <Kaart>
        <h1 className="font-heading text-2xl font-bold text-donkerblauw">Bedankt voor je review!</h1>
        <p className="mt-3 text-grijsblauw">
          Met jouw mening kunnen we zien wat goed gaat en wat beter kan. Je kunt deze pagina nu sluiten.
        </p>
      </Kaart>
    )
  }

  const { gegevens } = resultaat

  async function verstuur(e: FormEvent) {
    e.preventDefault()
    if (!sterren) return setFout('Kies een aantal sterren')
    if (!positief.trim() || !negatief.trim()) return setFout('Vul zowel positief als negatief in')

    setBezig(true)
    setFout('')
    try {
      const res = await fetch(`/api/review/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sterren, positief, negatief }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.fout ?? 'Je review kon niet worden opgeslagen')
      setKlaar(true)
    } catch (err) {
      setFout(err instanceof Error ? err.message : 'Je review kon niet worden opgeslagen')
    } finally {
      setBezig(false)
    }
  }

  const veld = (
    id: string,
    label: string,
    waarde: string,
    zet: (w: string) => void,
    voorbeeld: string,
    kleur: string,
  ) => (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <label htmlFor={id} className={`text-sm font-semibold ${kleur}`}>
          {label}
        </label>
        <span className={`text-xs ${waarde.length > MAX_TEKST - 20 ? 'text-[#D1495B]' : 'text-grijsblauw'}`}>
          {waarde.length}/{MAX_TEKST}
        </span>
      </div>
      <textarea
        id={id}
        value={waarde}
        onChange={(e) => {
          zet(e.target.value)
          setFout('')
        }}
        maxLength={MAX_TEKST}
        rows={3}
        placeholder={voorbeeld}
        className="w-full rounded-xl border border-[#dce4ee] px-4 py-3 outline-none focus:border-blauw resize-none"
      />
    </div>
  )

  return (
    <Kaart>
      <p className="text-xs font-bold tracking-widest uppercase text-blauw">Jouw mening</p>
      <h1 className="font-heading text-2xl font-bold text-donkerblauw mt-2">
        {gegevens.voornaam ? `Hoe bevalt je kamer, ${gegevens.voornaam}?` : 'Hoe bevalt je kamer?'}
      </h1>
      <p className="mt-1 text-grijsblauw">
        {gegevens.adres}, {gegevens.stad}
      </p>

      <form onSubmit={verstuur} className="mt-6 flex flex-col gap-5">
        <div className="rounded-xl bg-lichtblauw py-5">
          <SterrenKiezer
            waarde={sterren}
            onKies={(n) => {
              setSterren(n)
              setFout('')
            }}
          />
        </div>

        {veld('positief', 'Wat vind je positief?', positief, setPositief, 'Bijvoorbeeld: fijne huisgenoten en een ruime keuken', 'text-[#2A9D8F]')}
        {veld('negatief', 'Wat kan beter?', negatief, setNegatief, 'Bijvoorbeeld: de verwarming valt soms uit', 'text-[#D1495B]')}

        {fout && (
          <p role="alert" className="text-sm text-[#D1495B]">
            {fout}
          </p>
        )}

        <button
          type="submit"
          disabled={bezig}
          className="rounded-xl bg-blauw px-5 py-3 font-semibold text-white hover:bg-donkerblauw transition disabled:opacity-50"
        >
          {bezig ? 'Versturen...' : 'Review versturen'}
        </button>
      </form>
    </Kaart>
  )
}
import { useEffect, useMemo, useState } from 'react'
import type { Locatie, Ontvanger } from '../types'

type Tab = 'huizen' | 'personen' | 'email'
type LosseMail = { email: string; huis_id: number }

const geldigeEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const naamVan = (o: Ontvanger) => [o.voornaam, o.achternaam].filter(Boolean).join(' ') || o.email

export default function ReviewVerzoekModal({
  locaties,
  ontvangers,
  onSluit,
}: {
  locaties: Locatie[]
  ontvangers: Ontvanger[]
  onSluit: () => void
}) {
  const [tab, setTab] = useState<Tab>('huizen')
  const [huizen, setHuizen] = useState<number[]>([])
  const [personen, setPersonen] = useState<string[]>([])
  const [losseMails, setLosseMails] = useState<LosseMail[]>([])
  const [zoek, setZoek] = useState('')
  const [nieuweMail, setNieuweMail] = useState('')
  const [nieuwHuis, setNieuwHuis] = useState<number>(locaties[0]?.huis_id ?? 0)
  const [fout, setFout] = useState('')
  const [bezig, setBezig] = useState(false)
  const [resultaat, setResultaat] = useState<{ verstuurd: number; mislukt: string[] } | null>(null)

  useEffect(() => {
    const toets = (e: KeyboardEvent) => e.key === 'Escape' && !bezig && onSluit()
    document.addEventListener('keydown', toets)
    return () => document.removeEventListener('keydown', toets)
  }, [bezig, onSluit])

  const aantalPerHuis = (huisId: number) => ontvangers.filter((o) => o.huis_id === huisId).length

  const totaal = useMemo(() => {
    const sleutels = new Set<string>()
    ontvangers
      .filter((o) => huizen.includes(o.huis_id) || personen.includes(`${o.student_id}|${o.huis_id}`))
      .forEach((o) => sleutels.add(`${o.email.toLowerCase()}|${o.huis_id}`))
    losseMails.forEach((m) => sleutels.add(`${m.email.toLowerCase()}|${m.huis_id}`))
    return sleutels.size
  }, [ontvangers, huizen, personen, losseMails])

  const gefilterd = ontvangers.filter((o) =>
    `${naamVan(o)} ${o.email} ${o.stad} ${o.adres}`.toLowerCase().includes(zoek.toLowerCase()),
  )

  const wissel = <T,>(lijst: T[], waarde: T) =>
    lijst.includes(waarde) ? lijst.filter((x) => x !== waarde) : [...lijst, waarde]

  function voegMailToe() {
    const email = nieuweMail.trim()
    if (!geldigeEmail(email)) return setFout('Vul een geldig e-mailadres in')
    if (losseMails.some((m) => m.email.toLowerCase() === email.toLowerCase() && m.huis_id === nieuwHuis)) {
      return setFout('Dit e-mailadres staat al in de lijst voor dit huis')
    }
    setLosseMails([...losseMails, { email, huis_id: nieuwHuis }])
    setNieuweMail('')
    setFout('')
  }

  async function verstuur() {
    setBezig(true)
    setFout('')
    try {
      const res = await fetch('/api/review-verzoek', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          huizen,
          personen: personen.map((p) => {
            const [student_id, huis_id] = p.split('|').map(Number)
            return { student_id, huis_id }
          }),
          emails: losseMails,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.fout ?? 'Versturen mislukt')
      setResultaat(data)
    } catch (err) {
      setFout(err instanceof Error ? err.message : 'Versturen mislukt')
    } finally {
      setBezig(false)
    }
  }

  const huisNaam = (id: number) => {
    const l = locaties.find((x) => x.huis_id === id)
    return l ? `${l.adres}, ${l.stad}` : `Huis ${id}`
  }

  const tabKlasse = (actief: boolean) =>
    `pb-3 font-semibold border-b-2 transition ${
      actief ? 'text-donkerblauw border-oranje' : 'text-grijsblauw border-transparent hover:text-donkerblauw'
    }`

  const vinkje = (aan: boolean) => (
    <span
      className={`w-4 h-4 shrink-0 rounded flex items-center justify-center border-2 ${
        aan ? 'bg-blauw border-blauw' : 'border-[#C9D3DF]'
      }`}
    >
      {aan && (
        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" aria-hidden="true">
          <path d="M5 12l5 5 9-10" />
        </svg>
      )}
    </span>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-donkerblauw/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && !bezig && onSluit()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="titel-verzoek" className="w-full max-w-2xl bg-white rounded-2xl shadow-xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-start p-6 pb-0">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-donkerblauw">Reviews</p>
            <h2 id="titel-verzoek" className="font-heading text-xl text-donkerblauw mt-1">Review vragen</h2>
          </div>
          <button onClick={onSluit} disabled={bezig} aria-label="Sluiten" className="text-2xl text-grijsblauw hover:text-donkerblauw">
            ×
          </button>
        </div>

        {resultaat ? (
          <div className="p-6 flex flex-col gap-4">
            <p className="text-donkerblauw font-semibold">
              {resultaat.verstuurd} {resultaat.verstuurd === 1 ? 'mail' : 'mails'} verstuurd.
            </p>
            {resultaat.mislukt.length > 0 && (
              <div className="rounded-xl bg-[#FFF0E0] p-4 text-sm text-donkerblauw">
                <p className="font-semibold mb-1">Niet gelukt bij:</p>
                <ul className="list-disc ml-5">
                  {resultaat.mislukt.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </div>
            )}
            <div className="flex justify-end">
              <button onClick={onSluit} className="rounded-xl bg-blauw px-5 py-3 font-semibold text-white hover:bg-donkerblauw transition">
                Sluiten
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex gap-8 border-b border-[#dce4ee] px-6 mt-4">
              <button className={tabKlasse(tab === 'huizen')} onClick={() => setTab('huizen')}>Huizen</button>
              <button className={tabKlasse(tab === 'personen')} onClick={() => setTab('personen')}>Personen</button>
              <button className={tabKlasse(tab === 'email')} onClick={() => setTab('email')}>E-mailadres</button>
            </div>

            <div className="p-6 overflow-y-auto overflow-x-hidden flex-1">
              {tab === 'huizen' && (
                <div className="flex flex-col gap-1">
                  <p className="text-sm text-grijsblauw mb-2">Alle bewoners van de gekozen huizen krijgen een mail.</p>
                  {locaties.map((l) => {
                    const aan = huizen.includes(l.huis_id)
                    const aantal = aantalPerHuis(l.huis_id)
                    return (
                      <button
                        key={l.huis_id}
                        onClick={() => setHuizen(wissel(huizen, l.huis_id))}
                        disabled={aantal === 0}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-lichtblauw disabled:opacity-40 disabled:hover:bg-transparent"
                      >
                        {vinkje(aan)}
                        <span className="flex-1">
                          <span className={`block ${aan ? 'font-semibold text-donkerblauw' : 'text-donkerblauw'}`}>{l.adres}</span>
                          <span className="block text-xs text-grijsblauw">{l.stad}</span>
                        </span>
                        <span className="text-sm text-grijsblauw">
                          {aantal} {aantal === 1 ? 'bewoner' : 'bewoners'}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {tab === 'personen' && (
                <div className="flex flex-col gap-3">
                  <input
                    type="search"
                    value={zoek}
                    onChange={(e) => setZoek(e.target.value)}
                    placeholder="Zoek op naam, e-mail of adres"
                    className="rounded-xl border border-[#dce4ee] px-4 py-3 outline-none focus:border-blauw"
                  />
                  <div className="flex flex-col gap-1">
                    {gefilterd.map((o) => {
                      const sleutel = `${o.student_id}|${o.huis_id}`
                      const aan = personen.includes(sleutel) || huizen.includes(o.huis_id)
                      return (
                        <button
                          key={sleutel}
                          onClick={() => setPersonen(wissel(personen, sleutel))}
                          disabled={huizen.includes(o.huis_id)}
                          title={huizen.includes(o.huis_id) ? 'Al gekozen via het huis' : undefined}
                          className="flex items-center gap-3 px-3 py-2 rounded-lg text-left hover:bg-lichtblauw disabled:opacity-60"
                        >
                          {vinkje(aan)}
                          <span className="flex-1">
                            <span className={`block ${aan ? 'font-semibold' : ''} text-donkerblauw`}>{naamVan(o)}</span>
                            <span className="block text-xs text-grijsblauw">{o.email}</span>
                          </span>
                          <span className="text-xs text-grijsblauw text-right">
                            {o.adres}
                            <br />
                            {o.stad}
                          </span>
                        </button>
                      )
                    })}
                    {gefilterd.length === 0 && <p className="text-sm text-grijsblauw px-3">Geen bewoners gevonden.</p>}
                  </div>
                </div>
              )}

              {tab === 'email' && (
                <div className="flex flex-col gap-4">
                  <p className="text-sm text-grijsblauw">
                    Voor iemand die niet in de lijst staat. Kies ook over welk huis de review gaat.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      value={nieuweMail}
                      onChange={(e) => {
                        setNieuweMail(e.target.value)
                        setFout('')
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && voegMailToe()}
                      placeholder="naam@voorbeeld.nl"
                      aria-label="E-mailadres"
                      className="flex-1 min-w-0 rounded-xl border border-[#dce4ee] px-4 py-3 outline-none focus:border-blauw"
                    />
                    <select
                      value={nieuwHuis}
                      onChange={(e) => setNieuwHuis(Number(e.target.value))}
                      aria-label="Huis"
                      className="sm:w-52 min-w-0 rounded-xl border border-[#dce4ee] px-4 py-3 outline-none focus:border-blauw bg-white"
                    >
                      {locaties.map((l) => (
                        <option key={l.huis_id} value={l.huis_id}>
                          {l.adres}, {l.stad}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={voegMailToe}
                      className="rounded-xl border border-blauw px-5 py-3 font-semibold text-blauw hover:bg-lichtblauw transition"
                    >
                      Toevoegen
                    </button>
                  </div>
                  <div className="flex flex-col gap-1">
                    {losseMails.map((m) => (
                      <div key={`${m.email}|${m.huis_id}`} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-lichtblauw/50">
                        <span className="flex-1">
                          <span className="block text-donkerblauw">{m.email}</span>
                          <span className="block text-xs text-grijsblauw">{huisNaam(m.huis_id)}</span>
                        </span>
                        <button
                          onClick={() => setLosseMails(losseMails.filter((x) => x !== m))}
                          aria-label={`${m.email} verwijderen`}
                          className="text-grijsblauw hover:text-donkerblauw text-xl"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-[#dce4ee] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-donkerblauw">
                  {totaal} {totaal === 1 ? 'ontvanger' : 'ontvangers'}
                </p>
                {fout && <p className="text-sm text-[#D1495B]">{fout}</p>}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onSluit}
                  disabled={bezig}
                  className="rounded-xl border border-[#dce4ee] px-5 py-3 font-semibold text-grijsblauw hover:bg-lichtblauw transition"
                >
                  Annuleren
                </button>
                <button
                  onClick={verstuur}
                  disabled={bezig || totaal === 0}
                  className="rounded-xl bg-blauw px-5 py-3 font-semibold text-white hover:bg-donkerblauw transition disabled:opacity-40"
                >
                  {bezig ? 'Versturen...' : 'Verstuur reviewverzoek'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
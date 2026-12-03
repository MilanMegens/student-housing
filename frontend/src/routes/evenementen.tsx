import { useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/evenementen')({
  component: Evenementen,
})

type Evenement = {
  id: number
  naam: string
  datum: string
  tijd: string
  huis: string
}

function Evenementen() {
  const [evenementen, setEvenementen] = useState<Evenement[]>([
    {
      id: 1,
      naam: 'Kerstborrel',
      datum: '2026-12-12',
      tijd: '19:00',
      huis: 'Huis A',
    },
    {
      id: 2,
      naam: 'Filmavond',
      datum: '2026-12-18',
      tijd: '20:00',
      huis: 'Huis B',
    },
    {
      id: 3,
      naam: 'Nieuwjaarsborrel',
      datum: '2027-01-05',
      tijd: '18:30',
      huis: 'Huis C',
    },
  ])

  const [zoekterm, setZoekterm] = useState('')
  const [formulierOpen, setFormulierOpen] = useState(false)

  // Houdt bij welk evenement wordt bewerkt.
  // null betekent dat we een nieuw evenement aanmaken.
  const [bewerkenId, setBewerkenId] = useState<number | null>(null)

  // Houdt bij welk evenement eventueel verwijderd wordt.
  const [verwijderId, setVerwijderId] = useState<number | null>(null)

  const [naam, setNaam] = useState('')
  const [datum, setDatum] = useState('')
  const [tijd, setTijd] = useState('')
  const [huis, setHuis] = useState('')

  const gefilterdeEvenementen = evenementen
    .filter((evenement) => {
      const zoektekst = zoekterm.toLowerCase()

      return (
        evenement.naam.toLowerCase().includes(zoektekst) ||
        evenement.huis.toLowerCase().includes(zoektekst) ||
        evenement.datum.includes(zoektekst) ||
        evenement.tijd.includes(zoektekst)
      )
    })
    .sort((a, b) => a.datum.localeCompare(b.datum))

  // Opent een leeg formulier voor een nieuw evenement.
  function openNieuwFormulier() {
    setBewerkenId(null)
    setNaam('')
    setDatum('')
    setTijd('')
    setHuis('')
    setFormulierOpen(true)
  }

  // Opent het formulier met de bestaande gegevens.
  function openBewerkFormulier(evenement: Evenement) {
    setBewerkenId(evenement.id)
    setNaam(evenement.naam)
    setDatum(evenement.datum)
    setTijd(evenement.tijd)
    setHuis(evenement.huis)
    setFormulierOpen(true)
  }

  // Sluit het formulier en maakt de velden weer leeg.
  function sluitFormulier() {
    setFormulierOpen(false)
    setBewerkenId(null)
    setNaam('')
    setDatum('')
    setTijd('')
    setHuis('')
  }

  // Slaat een nieuw evenement op of werkt een bestaand evenement bij.
  function bewerkOfVoegToe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (bewerkenId !== null) {
      // Er wordt een bestaand evenement bewerkt.
      setEvenementen((vorigeEvenementen) =>
        vorigeEvenementen.map((evenement) =>
          evenement.id === bewerkenId
            ? {
                ...evenement,
                naam,
                datum,
                tijd,
                huis,
              }
            : evenement,
        ),
      )
    } else {
      // Er wordt een nieuw evenement aangemaakt.
      const nieuwEvenement: Evenement = {
        id: Date.now(),
        naam,
        datum,
        tijd,
        huis,
      }

      setEvenementen((vorigeEvenementen) => [
        ...vorigeEvenementen,
        nieuwEvenement,
      ])
    }

    sluitFormulier()
  }

  // Verwijdert het gekozen evenement.
  function verwijderEvenement() {
    if (verwijderId === null) return

    setEvenementen((vorigeEvenementen) =>
      vorigeEvenementen.filter(
        (evenement) => evenement.id !== verwijderId,
      ),
    )

    setVerwijderId(null)
  }

  function formatteerDatum(datum: string) {
    return new Date(`${datum}T12:00:00`).toLocaleDateString('nl-NL')
  }

  const evenementOmTeVerwijderen = evenementen.find(
    (evenement) => evenement.id === verwijderId,
  )

  return (
    <div className="min-h-screen bg-gray-50 p-8 font-sans">
      <div className="mx-auto max-w-6xl">
        {/* Paginatitel */}
        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-donkerblauw">
            Evenementen
          </h1>
          <p className="mt-2 text-grijsblauw">
            Bekijk en beheer de geplande evenementen.
          </p>
        </div>

        {/* Zoekbalk en nieuwe-evenementknop */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row">
          <input
            type="search"
            value={zoekterm}
            onChange={(event) => setZoekterm(event.target.value)}
            placeholder="Zoek op evenement, datum, tijd of huis..."
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-blauw focus:ring-2 focus:ring-blauw/20"
          />

          <button
            type="button"
            onClick={openNieuwFormulier}
            className="rounded-lg bg-blauw px-5 py-3 font-semibold text-white transition hover:bg-donkerblauw"
          >
            + Nieuw evenement
          </button>
        </div>

        {/* Evenemententabel */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="font-heading text-lg font-bold text-donkerblauw">
              Geplande evenementen
            </h2>
            <p className="mt-1 text-sm text-grijsblauw">
              {gefilterdeEvenementen.length} evenement(en) gevonden
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-lichtblauw text-sm text-donkerblauw">
                <tr>
                  <th className="px-6 py-4 font-semibold">Evenement</th>
                  <th className="px-6 py-4 font-semibold">Datum</th>
                  <th className="px-6 py-4 font-semibold">Tijd</th>
                  <th className="px-6 py-4 font-semibold">Huis</th>
                  <th className="px-6 py-4 text-right font-semibold">Acties</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {gefilterdeEvenementen.map((evenement) => (
                  <tr key={evenement.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-donkerblauw">
                      {evenement.naam}
                    </td>
                    <td className="px-6 py-4 text-grijsblauw">
                      {formatteerDatum(evenement.datum)}
                    </td>
                    <td className="px-6 py-4 text-grijsblauw">
                      {evenement.tijd}
                    </td>
                    <td className="px-6 py-4 text-grijsblauw">
                      {evenement.huis}
                    </td>

                    {/* Bewerk- en verwijderknoppen */}
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => openBewerkFormulier(evenement)}
                          title="Evenement bewerken"
                          aria-label={`Bewerk ${evenement.naam}`}
                          className="rounded-lg p-2 text-blauw transition hover:bg-lichtblauw"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          onClick={() => setVerwijderId(evenement.id)}
                          title="Evenement verwijderen"
                          aria-label={`Verwijder ${evenement.naam}`}
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="m19 6-1 14H6L5 6" />
                            <path d="M10 11v5" />
                            <path d="M14 11v5" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {gefilterdeEvenementen.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-10 text-center text-grijsblauw"
                    >
                      Geen evenementen gevonden.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Formulier voor nieuw evenement of bewerken */}
      {formulierOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold text-donkerblauw">
                {bewerkenId === null
                  ? 'Nieuw evenement'
                  : 'Evenement bewerken'}
              </h2>

              <button
                type="button"
                onClick={sluitFormulier}
                className="text-2xl text-grijsblauw hover:text-donkerblauw"
                aria-label="Formulier sluiten"
              >
                ×
              </button>
            </div>

            <form onSubmit={bewerkOfVoegToe} className="space-y-4">
              <div>
                <label
                  htmlFor="naam"
                  className="mb-1 block text-sm font-semibold text-donkerblauw"
                >
                  Naam evenement
                </label>
                <input
                  id="naam"
                  type="text"
                  required
                  value={naam}
                  onChange={(event) => setNaam(event.target.value)}
                  placeholder="Bijvoorbeeld: Spelletjesavond"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blauw focus:ring-2 focus:ring-blauw/20"
                />
              </div>

              <div>
                <label
                  htmlFor="datum"
                  className="mb-1 block text-sm font-semibold text-donkerblauw"
                >
                  Datum
                </label>
                <input
                  id="datum"
                  type="date"
                  required
                  value={datum}
                  onChange={(event) => setDatum(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blauw focus:ring-2 focus:ring-blauw/20"
                />
              </div>

              <div>
                <label
                  htmlFor="tijd"
                  className="mb-1 block text-sm font-semibold text-donkerblauw"
                >
                  Tijd
                </label>
                <input
                  id="tijd"
                  type="time"
                  required
                  value={tijd}
                  onChange={(event) => setTijd(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blauw focus:ring-2 focus:ring-blauw/20"
                />
              </div>

              <div>
                <label
                  htmlFor="huis"
                  className="mb-1 block text-sm font-semibold text-donkerblauw"
                >
                  Huis
                </label>
                <input
                  id="huis"
                  type="text"
                  required
                  value={huis}
                  onChange={(event) => setHuis(event.target.value)}
                  placeholder="Bijvoorbeeld: Huis A"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blauw focus:ring-2 focus:ring-blauw/20"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={sluitFormulier}
                  className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-grijsblauw hover:bg-gray-50"
                >
                  Annuleren
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-blauw px-5 py-3 font-semibold text-white hover:bg-donkerblauw"
                >
                  {bewerkenId === null
                    ? 'Evenement toevoegen'
                    : 'Wijzigingen opslaan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bevestigingspopup voor verwijderen */}
      {verwijderId !== null && evenementOmTeVerwijderen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="font-heading text-xl font-bold text-donkerblauw">
              Evenement verwijderen?
            </h2>

            <p className="mt-3 text-grijsblauw">
              Weet je zeker dat je het evenement{' '}
              <span className="font-semibold text-donkerblauw">
                {evenementOmTeVerwijderen.naam}
              </span>{' '}
              wilt verwijderen?
            </p>

            <p className="mt-2 text-sm text-grijsblauw">
              Deze actie kan niet ongedaan worden gemaakt.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setVerwijderId(null)}
                className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-grijsblauw hover:bg-gray-50"
              >
                Nee
              </button>

              <button
                type="button"
                onClick={verwijderEvenement}
                className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700"
              >
                Ja, verwijderen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export type Maand = { jaar: number; maand: number; elektriciteit: number; gas: number }
export type HuisMaand = { huis_id: number; jaar: number; maand: number; elektriciteit: number; gas: number }
export type Punt = { label: string; elektriciteit: number; gas: number }
export type Soort = 'alles' | 'energie' | 'gas'
export type Huis = { huis_id: number; stad: string; adres: string }
export type Locatie = { huis_id: number; stad: string; adres: string; gemiddelde: number | null; aantal: number }
export type HuisDetail = {
  huis_id: number
  stad: string
  adres: string
  kamers_beschikbaar: number | null
  vierkante_meters: number | null
  prijs_per_kamer: number | null
}
export type Review = {
  review_id: number
  voornaam: string | null
  achternaam: string | null
  sterren: number | null
  positief: string | null
  negatief: string | null
}
export type Ontvanger = {
  student_id: number
  voornaam: string | null
  achternaam: string | null
  email: string
  huis_id: number
  stad: string
  adres: string
}
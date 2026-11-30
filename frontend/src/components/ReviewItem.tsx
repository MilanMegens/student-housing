import { useState } from 'react'
import Sterren from './Sterren'
import type { Review } from '../types'

function initialen(voornaam: string | null, achternaam: string | null) {
  return [voornaam ?? '', ...(achternaam ?? '').split(' ')]
    .filter(Boolean)
    .map((deel) => deel[0])
    .join('')
}

export default function ReviewItem({ review, standaardOpen }: { review: Review; standaardOpen: boolean }) {
  const [open, setOpen] = useState(standaardOpen)
  const naam = [review.voornaam, review.achternaam].filter(Boolean).join(' ') || 'Onbekende bewoner'

  return (
    <div className="border-t border-[#dce4ee] py-4">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center gap-4 text-left"
      >
        <span className="w-11 h-11 shrink-0 rounded-full bg-lichtblauw flex items-center justify-center text-sm font-bold text-donkerblauw">
          {initialen(review.voornaam, review.achternaam)}
        </span>
        <span className="flex-1 font-semibold text-donkerblauw">{naam}</span>
        {review.sterren !== null && <Sterren score={review.sterren} klein />}
        <svg
          viewBox="0 0 24 24"
          className={`w-5 h-5 text-donkerblauw transition ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="ml-15 mt-4 rounded-xl bg-lichtblauw/50 px-5 py-4 grid grid-cols-[90px_1fr] gap-x-6 gap-y-3 text-sm">
          <span className="font-semibold text-[#2A9D8F]">Positief</span>
          <span className="text-grijsblauw">{review.positief || 'Niets ingevuld'}</span>
          <span className="font-semibold text-[#D1495B]">Negatief</span>
          <span className="text-grijsblauw">{review.negatief || 'Niets ingevuld'}</span>
        </div>
      )}
    </div>
  )
}
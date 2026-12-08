import { useState } from 'react'

const ster = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'
const labels = ['Slecht', 'Matig', 'Oké', 'Goed', 'Uitstekend']

export default function SterrenKiezer({ waarde, onKies }: { waarde: number; onKies: (n: number) => void }) {
  const [hover, setHover] = useState(0)
  const getoond = hover || waarde

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex sm:gap-1" role="radiogroup" aria-label="Aantal sterren" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={waarde === n}
            aria-label={`${n} ${n === 1 ? 'ster' : 'sterren'}`}
            onClick={() => onKies(n)}
            onMouseEnter={() => setHover(n)}
            className="p-1 transition hover:scale-110"
          >
            <svg viewBox="0 0 24 24" className="w-8 h-8 sm:w-10 sm:h-10" aria-hidden="true">
              <path
                d={ster}
                fill={n <= getoond ? '#D69E4A' : 'none'}
                stroke={n <= getoond ? '#D69E4A' : '#C9D3DF'}
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ))}
      </div>
      <p className="text-sm font-semibold text-donkerblauw h-5">{getoond ? labels[getoond - 1] : 'Kies een aantal sterren'}</p>
    </div>
  )
}
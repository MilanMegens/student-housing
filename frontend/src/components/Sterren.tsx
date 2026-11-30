const ster = 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z'

export default function Sterren({ score, klein = false }: { score: number; klein?: boolean }) {
  const maat = klein ? 'w-4 h-4' : 'w-5 h-5'
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${score} van de 5 sterren`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const deel = Math.min(Math.max(score - (i - 1), 0), 1) * 100
        return (
          <span key={i} className={`relative ${maat}`}>
            <svg viewBox="0 0 24 24" className={`absolute inset-0 ${maat}`} aria-hidden="true">
              <path d={ster} fill="none" stroke="#C9D3DF" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${deel}%` }}>
              <svg viewBox="0 0 24 24" className={maat} aria-hidden="true">
                <path d={ster} fill="#D69E4A" stroke="#D69E4A" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </span>
          </span>
        )
      })}
    </div>
  )
}
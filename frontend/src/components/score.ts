export const formatScore = (score: number) =>
  score.toLocaleString('nl-NL', { maximumFractionDigits: 2 })
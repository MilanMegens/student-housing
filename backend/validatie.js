// Controles op invoer, op één plek zodat ze los te testen zijn

// Een code uit een reviewlink: precies 64 tekens, 0-9 en a-f
export const geldigeToken = (token) => typeof token === 'string' && /^[a-f0-9]{64}$/.test(token)

// Een e-mailadres van maximaal 100 tekens met iets@iets.iets
export const geldigeEmail = (email) =>
  typeof email === 'string' && email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

// Verbruik van de Arduino: weggelaten mag, anders een heel getal van 0 tot en met 100000
export const geldigVerbruik = (w) => w === undefined || (Number.isInteger(w) && w >= 0 && w <= 100000)

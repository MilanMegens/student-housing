
import app from './app.js'

// Alleen het starten van de server staat hier.
// De routes staan in app.js, zodat de tests de API kunnen aanroepen zonder dat de server echt start.
const poort = process.env.PORT || 3000

app.listen(poort, () => console.log(`Back-end draait op poort ${poort}`))

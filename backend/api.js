import express from 'express'
import { db } from './db.js'
import reviewVerzoekRouter from './reviewVerzoek.js'
import reviewPlaatsenRouter from './reviewPlaatsen.js'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { geldigVerbruik } from './validatie.js'

const app = express()
app.use(express.json())

app.use('/api/review-verzoek', reviewVerzoekRouter)
app.use('/api/review', reviewPlaatsenRouter)

app.get('/api/test', async (req, res) => {
  const [rows] = await db.execute('SELECT 1 + 1 AS uitkomst')
  res.json(rows)
})

app.get('/api/energie', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT jaar, maand, SUM(elektriciteit) AS elektriciteit, SUM(gas) AS gas
      FROM energiekosten
      GROUP BY jaar, maand
      ORDER BY jaar, maand
    `)
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon energiedata niet ophalen' })
  }
})

app.get('/api/energie/per-huis', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT huis_id, jaar, maand, elektriciteit, gas
      FROM energiekosten
      ORDER BY huis_id, jaar, maand
    `)
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon energiedata per huis niet ophalen' })
  }
})

app.get('/api/huizen', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT huis_id, stad, Adres AS adres
      FROM huis
      ORDER BY huis_id
    `)
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon huizen niet ophalen' })
  }
})

app.get('/api/reviews/locaties', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT h.huis_id, h.stad, h.Adres AS adres,
             AVG(r.sterren) AS gemiddelde,
             COUNT(r.review_id) AS aantal
      FROM huis h
      LEFT JOIN review r ON r.huis_id = h.huis_id
      GROUP BY h.huis_id, h.stad, h.Adres
      ORDER BY h.huis_id
    `)
    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon reviews niet ophalen' })
  }
})

app.get('/api/reviews/:huisId', async (req, res) => {
  const huisId = Number(req.params.huisId)
  if (!Number.isInteger(huisId) || huisId <= 0) {
    return res.status(404).json({ fout: 'Locatie niet gevonden' })
  }

  try {
    const [huizen] = await db.execute(
      `SELECT huis_id, stad, Adres AS adres, kamers_beschikbaar, vierkante_meters, prijs_per_kamer
       FROM huis WHERE huis_id = ?`,
      [huisId],
    )
    if (huizen.length === 0) {
      return res.status(404).json({ fout: 'Locatie niet gevonden' })
    }

    const [reviews] = await db.execute(
      `SELECT r.review_id, s.voornaam, s.achternaam, r.sterren, r.positief, r.negatief
       FROM review r
       LEFT JOIN student s ON s.student_id = r.student_id
       WHERE r.huis_id = ?
       ORDER BY r.review_id DESC`,
      [huisId],
    )

    res.json({ huis: huizen[0], reviews })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon reviews niet ophalen' })
  }
})

// Alleen een sensor met de juiste sleutel mag metingen opslaan
function checkSleutel(req, res, next) {
  const sleutel = process.env.METING_API_KEY ?? ''
  const a = Buffer.from(req.get('X-API-Key') ?? '')
  const b = Buffer.from(sleutel)
  if (!sleutel || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ fout: 'Geen toegang' })
  }
  next()
}

// POST /api/metingen  Body: { "huis_id": 1, "elektriciteit": 2, "gas": 1 }
// Telt het verbruik op bij de huidige maand van dat huis in energiekosten
app.post('/api/metingen', checkSleutel, async (req, res) => {
  const { huis_id, elektriciteit, gas } = req.body ?? {}

  if (!Number.isInteger(huis_id) || huis_id <= 0) return res.status(400).json({ fout: 'Ongeldig huis_id' })
  if (!geldigVerbruik(elektriciteit) || !geldigVerbruik(gas)) {
    return res.status(400).json({ fout: 'Verbruik moet een heel getal van 0 of hoger zijn' })
  }
  if (elektriciteit === undefined && gas === undefined) {
    return res.status(400).json({ fout: 'Stuur elektriciteit, gas of allebei' })
  }

  try {
    const [huis] = await db.execute('SELECT huis_id FROM huis WHERE huis_id = ?', [huis_id])
    if (huis.length === 0) return res.status(404).json({ fout: 'Huis bestaat niet' })

    await db.execute(
      `INSERT INTO energiekosten (huis_id, jaar, maand, gas, elektriciteit)
       VALUES (?, YEAR(NOW()), MONTH(NOW()), ?, ?)
       ON DUPLICATE KEY UPDATE
         gas = COALESCE(gas, 0) + VALUES(gas),
         elektriciteit = COALESCE(elektriciteit, 0) + VALUES(elektriciteit)`,
      [huis_id, gas ?? 0, elektriciteit ?? 0],
    )
    res.status(201).json({ opgeslagen: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon meting niet opslaan' })
  }
})

// Haalt alle evenementen op uit de database.
app.get('/api/evenementen', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        e.evenement_id AS id,
        e.titel AS naam,
        DATE_FORMAT(e.datum, '%Y-%m-%d') AS datum,
        DATE_FORMAT(e.datum, '%H:%i') AS tijd,
        e.huis_id AS huisId,
        CONCAT(
          h.stad,
          ' - ',
          COALESCE(NULLIF(h.Adres, ''), CONCAT('Huis ', h.huis_id))
        ) AS huis
      FROM evenement e
      INNER JOIN huis h ON e.huis_id = h.huis_id
      ORDER BY e.datum
    `)

    res.json(rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon evenementen niet ophalen' })
  }
})

// Voegt een nieuw evenement toe.
app.post('/api/evenementen', async (req, res) => {
  try {
    const { naam, datum, tijd, huisId } = req.body ?? {}

    if (
      typeof naam !== 'string' ||
      !naam.trim() ||
      typeof datum !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(datum) ||
      typeof tijd !== 'string' ||
      !/^\d{2}:\d{2}$/.test(tijd) ||
      !Number.isInteger(Number(huisId)) ||
      Number(huisId) <= 0
    ) {
      return res.status(400).json({ fout: 'Vul alle evenementgegevens correct in.' })
    }

    const [result] = await db.execute(
      `INSERT INTO evenement (medewerker_id, huis_id, titel, datum)
       VALUES (?, ?, ?, ?)`,
      [1, Number(huisId), naam.trim(), `${datum} ${tijd}:00`],
    )

    res.status(201).json({
      bericht: 'Evenement toegevoegd',
      id: result.insertId,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon evenement niet toevoegen' })
  }
})

// Past een bestaand evenement aan.
app.put('/api/evenementen/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const { naam, datum, tijd, huisId } = req.body ?? {}

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      typeof naam !== 'string' ||
      !naam.trim() ||
      typeof datum !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(datum) ||
      typeof tijd !== 'string' ||
      !/^\d{2}:\d{2}$/.test(tijd) ||
      !Number.isInteger(Number(huisId)) ||
      Number(huisId) <= 0
    ) {
      return res.status(400).json({ fout: 'Vul alle evenementgegevens correct in.' })
    }

    const [bestaand] = await db.execute(
      'SELECT evenement_id FROM evenement WHERE evenement_id = ?',
      [id],
    )

    if (bestaand.length === 0) {
      return res.status(404).json({ fout: 'Evenement niet gevonden' })
    }

    await db.execute(
      `UPDATE evenement
       SET huis_id = ?, titel = ?, datum = ?
       WHERE evenement_id = ?`,
      [Number(huisId), naam.trim(), `${datum} ${tijd}:00`, id],
    )

    res.json({ bericht: 'Evenement aangepast' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon evenement niet aanpassen' })
  }
})

// Verwijdert een evenement.
app.delete('/api/evenementen/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ fout: 'Ongeldig evenement-ID' })
    }

    const [result] = await db.execute(
      'DELETE FROM evenement WHERE evenement_id = ?',
      [id],
    )

    if (result.affectedRows === 0) {
      return res.status(404).json({ fout: 'Evenement niet gevonden' })
    }

    res.json({ bericht: 'Evenement verwijderd' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon evenement niet verwijderen' })
  }
})


// De gebouwde React-site. Alle andere adressen, zoals /reviews/3, gaan naar index.html
const map = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(map, '../frontend/dist')

app.use(express.static(dist))

app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')))

export default app
 
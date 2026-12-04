import express from 'express'
import { db } from './db.js'
import reviewVerzoekRouter from './reviewVerzoek.js'
import reviewPlaatsenRouter from './reviewPlaatsen.js'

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

import path from 'node:path'
import { fileURLToPath } from 'node:url'

const map = path.dirname(fileURLToPath(import.meta.url))
const dist = path.join(map, '../frontend/dist')

app.use(express.static(dist))

app.get(/^\/(?!api).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')))

app.listen(3000, () => console.log('Back-end draait op poort 3000'))
import express from 'express'
import crypto from 'node:crypto'
import { db } from './db.js'
import { verstuurMail } from './mailer.js'
import { reviewVerzoekMail } from './mail/reviewVerzoek.js'

const router = express.Router()
const MAX_ONTVANGERS = 200
const geldigeEmail = (email) => typeof email === 'string' && email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const geldigId = (id) => Number.isInteger(id) && id > 0

async function haalBewonersOp() {
  const [rows] = await db.execute(`
    SELECT DISTINCT s.student_id, s.voornaam, s.achternaam, s.email, h.huis_id, h.stad, h.Adres AS adres
    FROM huurperiode hp
    JOIN student s ON s.student_id = hp.student_id
    JOIN huis h ON h.huis_id = hp.huis_id
    WHERE s.email IS NOT NULL
    ORDER BY h.huis_id, s.achternaam, s.voornaam
  `)
  return rows
}

router.get('/ontvangers', async (req, res) => {
  try {
    res.json(await haalBewonersOp())
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon bewoners niet ophalen' })
  }
})

router.post('/', async (req, res) => {
  const { huizen = [], personen = [], emails = [] } = req.body ?? {}

  // Invoer controleren
  if (!Array.isArray(huizen) || !Array.isArray(personen) || !Array.isArray(emails)) {
    return res.status(400).json({ fout: 'Ongeldige invoer' })
  }
  if (!huizen.every(geldigId)) return res.status(400).json({ fout: 'Ongeldig huis' })
  if (!personen.every((p) => geldigId(p?.student_id) && geldigId(p?.huis_id))) {
    return res.status(400).json({ fout: 'Ongeldige persoon' })
  }
  if (!emails.every((e) => geldigeEmail(e?.email) && geldigId(e?.huis_id))) {
    return res.status(400).json({ fout: 'Ongeldig e-mailadres of huis' })
  }

  try {
    const bewoners = await haalBewonersOp()
    const [huisRijen] = await db.execute('SELECT huis_id FROM huis')
    const bestaandeHuizen = new Set(huisRijen.map((h) => h.huis_id))

    const ontvangers = new Map()
    const voegToe = (o) => {
      const sleutel = `${o.email.toLowerCase()}|${o.huis_id}`
      if (!ontvangers.has(sleutel)) ontvangers.set(sleutel, o)
    }

    for (const b of bewoners) {
      if (huizen.includes(b.huis_id)) voegToe(b)
    }
    for (const p of personen) {
      const b = bewoners.find((x) => x.student_id === p.student_id && x.huis_id === p.huis_id)
      if (!b) return res.status(400).json({ fout: `Bewoner ${p.student_id} hoort niet bij huis ${p.huis_id}` })
      voegToe(b)
    }
    for (const e of emails) {
      if (!bestaandeHuizen.has(e.huis_id)) return res.status(400).json({ fout: `Huis ${e.huis_id} bestaat niet` })
      voegToe({ student_id: null, voornaam: null, email: e.email.trim(), huis_id: e.huis_id })
    }

    if (ontvangers.size === 0) return res.status(400).json({ fout: 'Kies minimaal één ontvanger' })
    if (ontvangers.size > MAX_ONTVANGERS) {
      return res.status(400).json({ fout: `Maximaal ${MAX_ONTVANGERS} ontvangers per keer` })
    }

    let verstuurd = 0
    const mislukt = []
    for (const o of ontvangers.values()) {
      const token = crypto.randomBytes(32).toString('hex')
      try {
        await db.execute(
          'INSERT INTO review_verzoek (token, huis_id, student_id, email) VALUES (?, ?, ?, ?)',
          [token, o.huis_id, o.student_id, o.email],
        )
        const mail = reviewVerzoekMail({ voornaam: o.voornaam, token })
        await verstuurMail({ aan: o.email, ...mail })
        verstuurd++
      } catch (err) {
        console.error(`Reviewmail naar ${o.email} mislukt:`, err.message)
        mislukt.push(o.email)
      }
    }

    console.log(`Reviewverzoek: ${verstuurd} verstuurd, ${mislukt.length} mislukt`)
    res.status(201).json({ verstuurd, mislukt })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Kon de reviewverzoeken niet versturen' })
  }
})

export default router
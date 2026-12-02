import express from 'express'
import { db } from './db.js'

const router = express.Router()
const MAX_TEKST = 255
const geldigeToken = (token) => /^[a-f0-9]{64}$/.test(token)

async function zoekVerzoek(token, verbinding = db, opslot = false) {
  const [rows] = await verbinding.execute(
    `SELECT rv.verzoek_id, rv.huis_id, rv.student_id, rv.gebruikt, h.stad, h.Adres AS adres, s.voornaam
     FROM review_verzoek rv
     JOIN huis h ON h.huis_id = rv.huis_id
     LEFT JOIN student s ON s.student_id = rv.student_id
     WHERE rv.token = ?${opslot ? ' FOR UPDATE' : ''}`,
    [token],
  )
  return rows[0]
}

router.get('/:token', async (req, res) => {
  const { token } = req.params
  if (!geldigeToken(token)) return res.status(404).json({ fout: 'Deze link is niet geldig' })

  try {
    const verzoek = await zoekVerzoek(token)
    if (!verzoek) return res.status(404).json({ fout: 'Deze link is niet geldig' })
    if (verzoek.gebruikt) return res.status(410).json({ fout: 'Je hebt al een review geplaatst' })

    res.json({ voornaam: verzoek.voornaam, stad: verzoek.stad, adres: verzoek.adres })
  } catch (err) {
    console.error(err)
    res.status(500).json({ fout: 'Er ging iets mis, probeer het later opnieuw' })
  }
})

router.post('/:token', async (req, res) => {
  const { token } = req.params
  if (!geldigeToken(token)) return res.status(404).json({ fout: 'Deze link is niet geldig' })

  const { sterren, positief, negatief } = req.body ?? {}
  const pos = typeof positief === 'string' ? positief.trim() : ''
  const neg = typeof negatief === 'string' ? negatief.trim() : ''

  if (!Number.isInteger(sterren) || sterren < 1 || sterren > 5) {
    return res.status(400).json({ fout: 'Kies 1 tot 5 sterren' })
  }
  if (!pos || !neg) return res.status(400).json({ fout: 'Vul zowel positief als negatief in' })
  if (pos.length > MAX_TEKST || neg.length > MAX_TEKST) {
    return res.status(400).json({ fout: `Maximaal ${MAX_TEKST} tekens per veld` })
  }

  const verbinding = await db.getConnection()
  try {
    await verbinding.beginTransaction()

    const verzoek = await zoekVerzoek(token, verbinding, true)
    if (!verzoek) {
      await verbinding.rollback()
      return res.status(404).json({ fout: 'Deze link is niet geldig' })
    }
    if (verzoek.gebruikt) {
      await verbinding.rollback()
      return res.status(410).json({ fout: 'Je hebt al een review geplaatst' })
    }

    let kamerId = null
    if (verzoek.student_id) {
      const [kamers] = await verbinding.execute(
        `SELECT kamer_id FROM huurperiode
         WHERE student_id = ? AND huis_id = ?
         ORDER BY eindjaar DESC LIMIT 1`,
        [verzoek.student_id, verzoek.huis_id],
      )
      kamerId = kamers[0]?.kamer_id ?? null
    }

    await verbinding.execute(
      `INSERT INTO review (student_id, huis_id, kamer_id, sterren, positief, negatief)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [verzoek.student_id, verzoek.huis_id, kamerId, sterren, pos, neg],
    )
    await verbinding.execute('UPDATE review_verzoek SET gebruikt = NOW() WHERE verzoek_id = ?', [verzoek.verzoek_id])

    await verbinding.commit()
    res.status(201).json({ ok: true })
  } catch (err) {
    await verbinding.rollback()
    console.error(err)
    res.status(500).json({ fout: 'Je review kon niet worden opgeslagen, probeer het later opnieuw' })
  } finally {
    verbinding.release()
  }
})

export default router
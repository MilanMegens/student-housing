import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import request from 'supertest'
import crypto from 'node:crypto'

// Er gaan tijdens de tests geen echte mails uit: verstuurMail doet alsof het lukt
vi.mock('../mailer.js', () => ({ verstuurMail: vi.fn().mockResolvedValue({}) }))

const { default: app } = await import('../app.js')
const { db } = await import('../db.js')
const { verstuurMail } = await import('../mailer.js')

// Een vaste sleutel voor de tests, los van die in .env
const SLEUTEL = 'testsleutel-vitest'
process.env.METING_API_KEY = SLEUTEL

// Adres dat alleen de tests gebruiken, zodat het opruimen niets anders raakt
const TEST_EMAIL = 'vitest@voorbeeld.nl'

afterAll(async () => {
  await db.execute('DELETE FROM review_verzoek WHERE email = ?', [TEST_EMAIL])
  await db.end()
})

describe('Energie en huizen', () => {
  it('IT1: GET /api/energie geeft verbruik per jaar en maand', async () => {
    const res = await request(app).get('/api/energie')
    expect(res.status).toBe(200)
    expect(res.body.length).toBeGreaterThan(0)
    expect(res.body[0]).toHaveProperty('jaar')
    expect(res.body[0]).toHaveProperty('gas')
  })

  it('IT2: GET /api/energie/per-huis geeft verbruik per huis', async () => {
    const res = await request(app).get('/api/energie/per-huis')
    expect(res.status).toBe(200)
    expect(res.body[0]).toHaveProperty('huis_id')
  })

  it('IT3: GET /api/huizen geeft 20 huizen met stad en adres', async () => {
    const res = await request(app).get('/api/huizen')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(20)
    expect(res.body[0]).toEqual(expect.objectContaining({ stad: expect.any(String), adres: expect.any(String) }))
  })
})

describe('Reviews bekijken', () => {
  it('IT4: GET /api/reviews/locaties geeft alle 20 huizen', async () => {
    const res = await request(app).get('/api/reviews/locaties')
    expect(res.status).toBe(200)
    expect(res.body).toHaveLength(20)
    expect(res.body[0]).toHaveProperty('gemiddelde')
  })

  it('IT5: GET /api/reviews/1 geeft huis 1 met zijn reviews', async () => {
    const res = await request(app).get('/api/reviews/1')
    expect(res.status).toBe(200)
    expect(res.body.huis.huis_id).toBe(1)
    expect(Array.isArray(res.body.reviews)).toBe(true)
  })

  it('IT6: GET /api/reviews/999 geeft 404', async () => {
    const res = await request(app).get('/api/reviews/999')
    expect(res.status).toBe(404)
  })

  it('ANF1: SQL-injectie in de URL geeft 404', async () => {
    const res = await request(app).get('/api/reviews/1%20OR%201=1')
    expect(res.status).toBe(404)
  })
})

describe('Reviewmail versturen', () => {
  it('IT7: GET /api/review-verzoek/ontvangers geeft bewoners met huis', async () => {
    const res = await request(app).get('/api/review-verzoek/ontvangers')
    expect(res.status).toBe(200)
    expect(res.body[0]).toEqual(expect.objectContaining({ email: expect.any(String), huis_id: expect.any(Number) }))
  })

  it('IT8: POST met één e-mailadres verstuurt één mail en slaat een code op', async () => {
    const res = await request(app)
      .post('/api/review-verzoek')
      .send({ emails: [{ email: TEST_EMAIL, huis_id: 1 }] })
    expect(res.status).toBe(201)
    expect(res.body.verstuurd).toBe(1)
    expect(verstuurMail).toHaveBeenCalledWith(expect.objectContaining({ aan: TEST_EMAIL }))

    const [rijen] = await db.execute('SELECT token FROM review_verzoek WHERE email = ?', [TEST_EMAIL])
    expect(rijen.length).toBeGreaterThan(0)
    expect(rijen[0].token).toMatch(/^[a-f0-9]{64}$/)
  })

  it('IT9: POST zonder ontvangers geeft 400', async () => {
    const res = await request(app).post('/api/review-verzoek').send({})
    expect(res.status).toBe(400)
  })

  it('IT10: POST met een ongeldig e-mailadres geeft 400', async () => {
    const res = await request(app)
      .post('/api/review-verzoek')
      .send({ emails: [{ email: 'test@', huis_id: 1 }] })
    expect(res.status).toBe(400)
  })
})

describe('Review plaatsen', () => {
  const token = crypto.randomBytes(32).toString('hex')
  const TEKST = 'Geplaatst door Vitest'
  const injectie = "'); DROP TABLE review; --"

  beforeAll(async () => {
    await db.execute('INSERT INTO review_verzoek (token, huis_id, student_id, email) VALUES (?, 1, NULL, ?)', [
      token,
      TEST_EMAIL,
    ])
  })

  afterAll(async () => {
    await db.execute('DELETE FROM review WHERE positief = ?', [TEKST])
  })

  it('IT12: een ongeldige of onbekende code geeft 404', async () => {
    expect((await request(app).get('/api/review/abc')).status).toBe(404)
    expect((await request(app).get(`/api/review/${'0'.repeat(64)}`)).status).toBe(404)
  })

  it('IT15: 6 sterren, een leeg veld of 256 tekens geeft 400', async () => {
    const url = `/api/review/${token}`
    expect((await request(app).post(url).send({ sterren: 6, positief: 'a', negatief: 'b' })).status).toBe(400)
    expect((await request(app).post(url).send({ sterren: 4, positief: '', negatief: 'b' })).status).toBe(400)
    expect((await request(app).post(url).send({ sterren: 4, positief: 'a'.repeat(256), negatief: 'b' })).status).toBe(
      400,
    )
  })

  it('IT13: een geldige review wordt opgeslagen en de link wordt gebruikt', async () => {
    const res = await request(app).post(`/api/review/${token}`).send({ sterren: 4, positief: TEKST, negatief: injectie })
    expect(res.status).toBe(201)

    const [reviews] = await db.execute('SELECT sterren, negatief FROM review WHERE positief = ?', [TEKST])
    expect(reviews).toHaveLength(1)
    expect(reviews[0].sterren).toBe(4)
    // ANF1: de SQL staat er letterlijk als tekst in, en de tabel bestaat nog
    expect(reviews[0].negatief).toBe(injectie)

    const [verzoek] = await db.execute('SELECT gebruikt FROM review_verzoek WHERE token = ?', [token])
    expect(verzoek[0].gebruikt).not.toBeNull()
  })

  it('IT14: dezelfde code nog een keer geeft 410', async () => {
    const res = await request(app).post(`/api/review/${token}`).send({ sterren: 4, positief: 'a', negatief: 'b' })
    expect(res.status).toBe(410)
  })
})

describe('Metingen van de Arduino', () => {
  const huidigeMaand = () =>
    db.execute(
      'SELECT gas, elektriciteit FROM energiekosten WHERE huis_id = 1 AND jaar = YEAR(NOW()) AND maand = MONTH(NOW())',
    )
  let voor

  beforeAll(async () => {
    const [rijen] = await huidigeMaand()
    voor = rijen[0]
  })

  // Zet de maand terug zoals hij was voor de test
  afterAll(async () => {
    if (voor) {
      await db.execute(
        'UPDATE energiekosten SET gas = ?, elektriciteit = ? WHERE huis_id = 1 AND jaar = YEAR(NOW()) AND maand = MONTH(NOW())',
        [voor.gas, voor.elektriciteit],
      )
    } else {
      await db.execute('DELETE FROM energiekosten WHERE huis_id = 1 AND jaar = YEAR(NOW()) AND maand = MONTH(NOW())')
    }
  })

  const meting = (body, sleutel = SLEUTEL) => request(app).post('/api/metingen').set('X-API-Key', sleutel).send(body)

  it('IT16: een geldige meting telt op bij de huidige maand', async () => {
    const res = await meting({ huis_id: 1, elektriciteit: 2, gas: 1 })
    expect(res.status).toBe(201)

    const [rijen] = await huidigeMaand()
    expect(rijen[0].elektriciteit).toBe((voor?.elektriciteit ?? 0) + 2)
    expect(rijen[0].gas).toBe((voor?.gas ?? 0) + 1)
  })

  it('IT17: zonder of met een verkeerde sleutel geeft 401', async () => {
    expect((await request(app).post('/api/metingen').send({ huis_id: 1, gas: 1 })).status).toBe(401)
    expect((await meting({ huis_id: 1, gas: 1 }, 'fout')).status).toBe(401)
  })

  it('IT18: een huis dat niet bestaat geeft 404', async () => {
    expect((await meting({ huis_id: 99, gas: 1 })).status).toBe(404)
  })

  it('IT19: een kommagetal of negatief getal geeft 400', async () => {
    expect((await meting({ huis_id: 1, gas: 0.5 })).status).toBe(400)
    expect((await meting({ huis_id: 1, gas: -1 })).status).toBe(400)
  })
})

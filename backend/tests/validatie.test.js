import { describe, it, expect } from 'vitest'
import { geldigeToken, geldigeEmail, geldigVerbruik } from '../validatie.js'

describe('geldigeToken', () => {
  it('UT5: 64 tekens met 0-9 en a-f is geldig', () => {
    expect(geldigeToken('a1'.repeat(32))).toBe(true)
  })
  it('UT6: te kort, hoofdletters of andere tekens zijn ongeldig', () => {
    expect(geldigeToken('a'.repeat(63))).toBe(false)
    expect(geldigeToken('A'.repeat(64))).toBe(false)
    expect(geldigeToken('g'.repeat(64))).toBe(false)
    expect(geldigeToken(undefined)).toBe(false)
  })
})

describe('geldigeEmail', () => {
  it('UT7: een normaal adres is geldig', () => {
    expect(geldigeEmail('test@voorbeeld.nl')).toBe(true)
  })
  it('UT8: half adres, geen @ of te lang is ongeldig', () => {
    expect(geldigeEmail('test@')).toBe(false)
    expect(geldigeEmail('geen-at.nl')).toBe(false)
    expect(geldigeEmail(`${'a'.repeat(90)}@voorbeeld.nl`)).toBe(false)
    expect(geldigeEmail("' OR 1=1 --")).toBe(false)
  })
})

describe('geldigVerbruik', () => {
  it('UT9: hele getallen van 0 of hoger, of weggelaten', () => {
    expect(geldigVerbruik(2)).toBe(true)
    expect(geldigVerbruik(0)).toBe(true)
    expect(geldigVerbruik(undefined)).toBe(true)
  })
  it('UT10: negatief, kommagetal, te groot of tekst is ongeldig', () => {
    expect(geldigVerbruik(-1)).toBe(false)
    expect(geldigVerbruik(0.5)).toBe(false)
    expect(geldigVerbruik(100001)).toBe(false)
    expect(geldigVerbruik('2')).toBe(false)
  })
})

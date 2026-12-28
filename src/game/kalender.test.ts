import { expect, it } from 'vitest'
import { berkasIcs, jamSah, tautanGoogle } from './kalender'

const ACARA = { jam: '18:30', hari: '2026-12-28', alamat: 'https://contoh.id' }

it('tautan Google Calendar berisi jam setempat dan berulang setiap hari', () => {
  const p = new URL(tautanGoogle(ACARA)).searchParams
  expect(p.get('dates')).toBe('20261228T183000/20261228T184500')
  expect(p.get('recur')).toBe('RRULE:FREQ=DAILY')
})
it('berkas kalender memakai baris CRLF, berulang, dan berbunyi tepat waktu', () => {
  const baris = berkasIcs(ACARA).split('\r\n')
  expect(baris).toEqual(expect.arrayContaining(['DTSTART:20261228T183000', 'DTEND:20261228T184500', 'RRULE:FREQ=DAILY', 'TRIGGER:PT0M']))
  expect(baris[0]).toBe('BEGIN:VCALENDAR')
})
it('menjelang tengah malam, acaranya tidak melompat ke jam yang tidak ada', () => {
  expect(berkasIcs({ ...ACARA, jam: '23:55' })).toContain('DTEND:20261228T235900')
})
it('jam yang belum lengkap ditolak', () => {
  expect(['18:30', '00:00', '', '24:00', '7:30'].map(jamSah)).toEqual([true, true, false, false, false])
})

import type { Hari } from './murojaah'

export const JAM_AWAL = '18:30'
export const jamSah = (jam: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(jam)

type Acara = { jam: string; hari: Hari; alamat: string }
const JUDUL = 'Waktunya murojaah'
// Nama anak sengaja tidak ditulis, karena kalender sering dibagikan ke orang lain.
const isi = (alamat: string) => `Buka Untai untuk melihat surah yang perlu diulang hari ini: ${alamat}`

/** Waktu setempat tanpa zona, supaya pengingatnya tetap di jam yang sama walau keluarga bepergian. */
function rentang({ jam, hari }: Acara): [string, string] {
  const [j, m] = jam.split(':').map(Number)
  const akhir = Math.min(j * 60 + m + 15, 23 * 60 + 59)
  const tulis = (menit: number) => `${hari.replaceAll('-', '')}T${String(Math.floor(menit / 60)).padStart(2, '0')}${String(menit % 60).padStart(2, '0')}00`
  return [tulis(j * 60 + m), tulis(akhir)]
}

export function tautanGoogle(acara: Acara): string {
  const p = new URLSearchParams({ action: 'TEMPLATE', text: JUDUL, dates: rentang(acara).join('/'), recur: 'RRULE:FREQ=DAILY', details: isi(acara.alamat) })
  return `https://calendar.google.com/calendar/render?${p}`
}

export function berkasIcs(acara: Acara): string {
  const [awal, akhir] = rentang(acara)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Untai//Murojaah//ID', 'BEGIN:VEVENT', 'UID:murojaah@untai', `DTSTAMP:${awal}Z`,
    `DTSTART:${awal}`, `DTEND:${akhir}`, 'RRULE:FREQ=DAILY', `SUMMARY:${JUDUL}`, `DESCRIPTION:${isi(acara.alamat)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${JUDUL}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}

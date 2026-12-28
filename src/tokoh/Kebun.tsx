import type { ReactNode } from 'react'
import { useSentuh, type Bunyi } from '../sentuh'
import type { NamaHiasan } from '../game/taman'
import { KepalaHewan, type NamaHewan } from './Hewan'
import { GambarHiasan } from './HiasanTaman'
import { LETAK, RUMAH } from './letak'

type PropsPetak = { letak: [number, number, number]; bunyi?: Bunyi; baru?: boolean; children: ReactNode }
function Petak({ letak: [x, bawah, lebar], bunyi, baru, children }: PropsPetak) {
  const { ke, ...sentuh } = useSentuh(bunyi)
  return (
    <g transform={`translate(${x - lebar / 2} ${bawah - lebar}) scale(${lebar / 100})`} className="petak" {...sentuh}>
      <g key={ke} className={ke ? 'lompat' : baru ? 'tumbuh' : undefined}>{children}</g>
    </g>
  )
}

const Semak = () => (
  <><path d="M2 100q-9-21 11-25 6-14 21-8 15-9 27 1 16-7 23 7 21 3 14 25z" fill="#3f9d63" /><circle cx="22" cy="88" r="4" fill="#f9b9c6" /><circle cx="50" cy="83" r="4" fill="#fff" /><circle cx="78" cy="89" r="4" fill="#ffd257" /></>
)
const Rumpun = ({ x, y, w }: { x: number; y: number; w: string }) => (
  <g transform={`translate(${x} ${y})`}><path d="M-9 0q1-9-4-14M-3 0V-17M4 0q0-10 5-15" stroke="#4fae72" strokeWidth="3.500" strokeLinecap="round" fill="none" /><circle cx="-3" cy="-19" r="4.500" fill={w} /><circle cx="-13" cy="-15" r="3.500" fill={w} /></g>
)

/** Tidak ada gerakan tanpa henti di sini: isinya bisa puluhan gambar, dan HP murah ikut menggambar ulang semuanya. */
export function Kebun({ hiasan, teman, baru }: { hiasan: NamaHiasan[]; teman: NamaHewan[]; baru?: NamaHiasan }) {
  const isi = [
    ...hiasan.map((n) => ({ kunci: n as string, letak: LETAK[n], gambar: <GambarHiasan siapa={n} />, bunyi: undefined as Bunyi | undefined })),
    ...teman.map((n) => ({ kunci: `teman-${n}`, letak: RUMAH[n], gambar: <><g clipPath="url(#di-atas-tanah)"><KepalaHewan siapa={n} raut="senang" /></g><Semak /></>, bunyi: n as Bunyi })),
  ].sort((a, b) => a.letak[1] - b.letak[1])
  return (
    <svg className="kebun" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <clipPath id="di-atas-tanah"><rect x="-30" y="-60" width="160" height="150" /></clipPath>
      <g fill="#fff" opacity="0.95"><path d="M80 96a24 24 0 0 1 4-47 32 32 0 0 1 60-8 25 25 0 0 1 28 28 14 14 0 0 1-6 27zM640 72a19 19 0 0 1 3-37 26 26 0 0 1 48-6 20 20 0 0 1 22 22 11 11 0 0 1-5 21zM1100 128a19 19 0 0 1 3-37 26 26 0 0 1 48-6 20 20 0 0 1 22 22 11 11 0 0 1-5 21z" /></g>
      <path d="M-1800 700V290h1400Q-160 210 110 262q210 40 430-14 210-46 420 16 200 46 440-10 200-40 600 40h1000v410z" fill="#bfe8c6" />
      <path d="M-1800 700V350h1500Q0 296 300 334q260 30 520-4 260-34 520 14 200 30 460 6h1200v350z" fill="#a0dbad" />
      <path d="M-1800 700V440h1500Q0 400 260 424q300 34 560-8 260-34 540 14 200 26 440 10h1200v260z" fill="#7cc68f" />
      <path d="M560 700q-60-90 20-130 90-44-30-92-120-50 40-100 46-22 30-44h28q30 34-24 62-110 50 10 88 150 52 40 112-50 40 20 104z" fill="#f6e3b8" />
      <path d="M650 336q110-10 224-2" stroke="#8a5f35" strokeWidth="5" fill="none" /><path d="M664 330v12M690 328v12M716 327v12M742 326v12M768 326v12M794 326v12M820 327v12M846 328v12" stroke="#8a5f35" strokeWidth="5" />
      <ellipse cx="712" cy="528" rx="172" ry="42" fill="#5cb87c" /><ellipse cx="712" cy="524" rx="160" ry="36" fill="#8fdcf2" /><path d="M596 512q16-7 32 0M796 516q14-6 28 0M690 548q18-7 36 0" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g fill="#fff" stroke="#d6e6dc" strokeWidth="2">{Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${388 + i * 24} 398v-30l7-8 7 8v30z`} />)}</g><path d="M384 380h166" stroke="#fff" strokeWidth="6" />
      {[[30, 440, '#fff'], [180, 456, '#f9b9c6'], [318, 566, '#fff'], [590, 446, '#ffd257'], [760, 452, '#f9b9c6'], [920, 420, '#fff'], [1172, 520, '#ffd257'], [118, 540, '#ffd257'], [950, 560, '#fff'], [1160, 592, '#f9b9c6'], [600, 596, '#f9b9c6'], [410, 474, '#fff']].map(([x, y, w]) => <Rumpun key={`${x}`} x={+x} y={+y} w={`${w}`} />)}
      {isi.map((i) => <Petak key={i.kunci} letak={i.letak} bunyi={i.bunyi} baru={i.kunci === baru}>{i.gambar}</Petak>)}
    </svg>
  )
}

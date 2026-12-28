import type { ReactNode } from 'react'
import type { NamaHiasan } from '../game/taman'
import { Mata, Mulut, Pipi } from './Wajah'

/** Wajah kecil yang sama untuk semua hiasan. */
const Muka = ({ x = 50, y, s = 1 }: { x?: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) translate(-50 -48)`}><Mata raut="biasa" y={46} jarak={12} r={5} /><Pipi y={57} jarak={20} /><Mulut raut="biasa" y={55} l={5} /></g>
)
const putar = (n: number, f: (sudut: number) => ReactNode) => Array.from({ length: n }, (_, i) => <g key={i}>{f((i * 360) / n)}</g>)

/** Hiasan taman, digambar di kotak 100 x 100 dan berdiri di garis bawahnya. */
const GAMBAR: Record<NamaHiasan, ReactNode> = {
  balon: (
    <>
      <path d="M24 50 50 98M50 56v42M76 50 50 98" stroke="#31458f" strokeWidth="1.8" fill="none" />
      <path d="m24 50 5 7H19zM76 50l5 7H71z" fill="#3f9fb4" /><ellipse cx="24" cy="31" rx="17" ry="21" fill="#5fc3d8" /><ellipse cx="76" cy="31" rx="17" ry="21" fill="#6cc488" />
      <path d="m50 52 6 8H44z" fill="#e0476d" /><ellipse cx="50" cy="28" rx="23" ry="28" fill="#f26d8d" /><path d="M36 18q3-9 11-11M12 24q2-6 7-8" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.75" /><Muka y={30} s={0.75} />
    </>
  ),
  kincir: (
    <>
      <path d="M30 98 40 36h20l10 62z" fill="#fff3dc" /><path d="M36 38 50 19l14 19z" fill="#e0476d" /><Muka y={82} s={0.62} />
      <g transform="translate(50 33)">{putar(4, (r) => <g transform={`rotate(${r + 45})`}><path d="M-1.500 0v-40h3V0z" fill="#8a5f35" /><path d="M1.500-40H14v26H1.500z" fill={r % 180 ? '#ffc93c' : '#5fc3d8'} /><path d="M1.500-27H14" stroke="#fff" strokeWidth="2" /></g>)}<circle r="5" fill="#f26d8d" /></g>
    </>
  ),
  semangka: (
    <>
      <path d="M4 50h92a46 46 0 0 1-92 0z" fill="#2f9e68" /><path d="M10 50h80a40 40 0 0 1-80 0z" fill="#eafbe0" /><path d="M15 50h70a35 35 0 0 1-70 0z" fill="#f2596f" />
      <path d="M24 57v5M76 57v5M32 71l2 4M68 71l-2 4M50 78v4" stroke="#1b2a63" strokeWidth="3.500" strokeLinecap="round" /><Muka y={63} s={0.72} />
    </>
  ),
  kereta: (
    <>
      <circle cx="27" cy="11" r="8" fill="#fff" /><circle cx="42" cy="5" r="6" fill="#fff" /><circle cx="53" cy="9" r="4" fill="#fff" />
      <path d="M19 22h16l-3 20H22z" fill="#31458f" /><rect x="6" y="40" width="56" height="38" rx="13" fill="#e0476d" /><rect x="54" y="24" width="38" height="54" rx="6" fill="#3f7fd6" /><rect x="50" y="18" width="46" height="9" rx="4.500" fill="#1b2a63" />
      <rect x="63" y="34" width="20" height="17" rx="4" fill="#fff6d0" /><rect x="4" y="74" width="90" height="8" rx="4" fill="#f7b718" /><Muka x={32} y={57} s={0.7} />
      {[20, 48, 78].map((x) => <g key={x}><circle cx={x} cy="86" r="12" fill="#1b2a63" /><circle cx={x} cy="86" r="5" fill="#ffc93c" /></g>)}
    </>
  ),
  bungamatahari: (
    <>
      <path d="M50 52v46" stroke="#2f9e68" strokeWidth="5.500" /><path d="M50 88q-22 0-26-15 22-3 26 15zM50 80q20-2 25-17-21 0-25 17z" fill="#2f9e68" />
      {putar(14, (r) => <ellipse cx="50" cy="10" rx="7.500" ry="14" fill="#ffc93c" transform={`rotate(${r} 50 35)`} />)}<circle cx="50" cy="35" r="21" fill="#f5a05c" /><Muka y={35} s={0.72} />
    </>
  ),
  katak: (
    <>
      <path d="M50 78c28 0 48 5 48 11S78 99 50 99 2 95 2 89q0-3 8-6l26 6-14-9q12-2 28-2z" fill="#2f9e68" />
      <ellipse cx="50" cy="68" rx="33" ry="24" fill="#6cc488" /><circle cx="32" cy="43" r="13" fill="#6cc488" /><circle cx="68" cy="43" r="13" fill="#6cc488" /><circle cx="32" cy="42" r="8.500" fill="#fff" /><circle cx="68" cy="42" r="8.500" fill="#fff" />
      <circle cx="33" cy="43" r="4.500" fill="#1b2a63" /><circle cx="67" cy="43" r="4.500" fill="#1b2a63" /><ellipse cx="50" cy="83" rx="19" ry="8" fill="#d9f2c4" /><Pipi y={66} jarak={25} /><path className="garis-wajah" stroke="#1b2a63" d="M34 64q16 15 32 0" />
      <ellipse cx="24" cy="89" rx="9" ry="5" fill="#4fae72" /><ellipse cx="76" cy="89" rx="9" ry="5" fill="#4fae72" />
    </>
  ),
  pesawat: (
    <>
      <path d="M74 44 88 16q9-3 10 6l-5 32z" fill="#f26d8d" /><ellipse cx="50" cy="54" rx="42" ry="21" fill="#ffd257" /><path d="M14 64q34 20 74-4-10 15-38 15-24 0-36-11z" fill="#f5a05c" />
      <circle cx="56" cy="46" r="5" fill="#fff" /><circle cx="70" cy="46" r="5" fill="#fff" /><path d="M46 60 62 88q10 3 9-6l-5-23z" fill="#f26d8d" /><ellipse cx="6" cy="54" rx="3.500" ry="19" fill="#31458f" /><circle cx="8" cy="54" r="5" fill="#e0476d" /><Muka x={31} y={53} s={0.72} />
    </>
  ),
  pohonapel: (
    <>
      <path d="M41 98q4-18 2-36h14q-2 18 2 36z" fill="#8a5f35" /><circle cx="25" cy="48" r="21" fill="#4fae72" /><circle cx="75" cy="48" r="21" fill="#4fae72" /><circle cx="50" cy="34" r="32" fill="#4fae72" />
      {[[18, 42], [82, 42], [32, 16], [68, 14], [26, 60], [74, 60]].map(([x, y]) => <g key={`${x}`}><circle cx={x} cy={y} r="6" fill="#e0476d" /><path d={`M${x} ${y - 5}q1-5 5-5`} stroke="#6b4a2b" strokeWidth="2" fill="none" /></g>)}<Muka y={43} s={0.9} />
    </>
  ),
  sepeda: (
    <>
      {[21, 79].map((x) => <g key={x}><circle cx={x} cy="79" r="17" fill="#fff" stroke="#1b2a63" strokeWidth="5" /><path d={`M${x - 14} 79h28M${x} 65v28`} stroke="#a9c8e8" strokeWidth="2" /><circle cx={x} cy="79" r="4" fill="#f7b718" /></g>)}
      <path d="M21 79 37 50h30l12 29M37 50l13 29 17-29M50 79H21M37 50l-3-9M67 50l-4-17h9" stroke="#e0476d" strokeWidth="5.500" fill="none" strokeLinecap="round" strokeLinejoin="round" /><path d="M25 40h19" stroke="#1b2a63" strokeWidth="7" strokeLinecap="round" />
      <path d="M70 31h30l-4 23H74z" fill="#f7b718" /><path d="M69 31h32" stroke="#c98306" strokeWidth="5" strokeLinecap="round" /><Muka x={85} y={44} s={0.48} />
    </>
  ),
  ikan: (
    <>
      <path d="M70 50q14-18 28-18-6 18 0 38-16 0-28-18z" fill="#f58634" /><path d="M34 30q14-22 34-14l-6 20z" fill="#f58634" /><ellipse cx="42" cy="52" rx="38" ry="27" fill="#ffb347" /><path d="M57 28q9 24 0 48M69 34q6 18 0 35" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.85" />
      <Muka x={31} y={52} s={0.85} /><path d="M4 92q8-9 16 0t16 0 16 0 16 0 16 0" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" />
    </>
  ),
  tenda: (
    <>
      <path d="M50 14V2l15 5-15 5z" fill="#e0476d" stroke="#8a5f35" strokeWidth="2" /><path d="M50 12 98 97H2z" fill="#5fc3d8" /><path d="M50 12 20 97H2zM50 12l30 85h18z" fill="#3f9fb4" /><path d="M50 60 66 97H34z" fill="#1b2a63" /><path d="M50 60 40 97h-6zM50 60l10 37h6z" fill="#ffd257" /><Muka y={45} s={0.62} />
    </>
  ),
  tulip: (
    <>
      <path d="M50 58v40" stroke="#2f9e68" strokeWidth="5.500" /><path d="M50 97Q26 92 22 62q24 6 28 35zM50 97q24-5 28-35-24 6-28 35z" fill="#4fae72" />
      <path d="M20 12q13 5 16 16Q40 12 50 4q10 8 14 24 3-11 16-16 8 52-30 54Q12 64 20 12z" fill="#b87ce0" /><path d="M36 28q-3 20 4 36M64 28q3 20-4 36" stroke="#9a5cc8" strokeWidth="2.600" fill="none" /><Muka y={44} s={0.8} />
    </>
  ),
  perahu: (
    <>
      <path d="M50 66V6" stroke="#8a5f35" strokeWidth="5" strokeLinecap="round" /><path d="M55 8q32 20 32 50H55z" fill="#fff" /><path d="M55 34h27q4 10 5 24H55z" fill="#5fc3d8" /><path d="M45 18Q22 34 18 58h27z" fill="#ffd257" /><path d="M50 2h14l-4 5 4 5H50z" fill="#e0476d" />
      <path d="M4 66h92q-6 28-22 28H26Q10 94 4 66z" fill="#e0476d" /><path d="M4 66h92l-2 7H6z" fill="#fff" /><Muka y={84} s={0.6} />
    </>
  ),
  merpati: (
    <>
      <path d="M72 58 98 50l-6 12 6 9-24 1z" fill="#dcebfa" /><ellipse cx="54" cy="60" rx="29" ry="18" fill="#fff" /><circle cx="28" cy="44" r="18" fill="#fff" /><path d="M46 60Q44 18 82 8q8 32-20 54z" fill="#c3dcf5" /><path d="M56 54q2-20 18-32" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M11 46 0 51l11 5z" fill="#f7b718" /><g transform="translate(-22 0)"><circle cx="44" cy="42" r="3.200" fill="#1b2a63" /><circle cx="56" cy="42" r="3.200" fill="#1b2a63" /></g><ellipse cx="38" cy="50" rx="4" ry="2.600" fill="#f26d8d" opacity="0.5" />
      <path d="M2 54q-2 14 6 22M3 62q-6-1-7 5M5 69q6-3 8 2" stroke="#2f9e68" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  landak: (
    <>
      <path d="M12 92 2 78l11-4L6 58l13-1-1-16 14 5 5-17 13 11 13-11 5 17 14-5-1 16 13 1-7 16 11 4-10 14z" fill="#8a5f35" /><path d="m22 60 4 7M36 44l3 8M64 44l-3 8M78 60l-4 7" stroke="#b98a58" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="50" cy="76" rx="30" ry="22" fill="#f6dcb4" /><Muka y={73} s={0.95} /><ellipse cx="50" cy="76" rx="4.500" ry="3.400" fill="#1b2a63" /><ellipse cx="30" cy="95" rx="9" ry="4.500" fill="#d9a56c" /><ellipse cx="70" cy="95" rx="9" ry="4.500" fill="#d9a56c" />
    </>
  ),
  payung: (
    <>
      <ellipse cx="50" cy="96" rx="34" ry="6" fill="#f3dfb0" /><path d="M50 30v66" stroke="#8a5f35" strokeWidth="5" strokeLinecap="round" /><path d="M2 54a48 48 0 0 1 96 0q-12-10-24 0-12-10-24 0-12-10-24 0-12-10-24 0z" fill="#f26d8d" /><path d="M26 54Q30 18 50 6q20 12 24 48-12-10-24 0-12-10-24 0z" fill="#ffd257" /><circle cx="50" cy="5" r="4" fill="#e0476d" /><Muka y={34} s={0.72} />
    </>
  ),
  lentera: (
    <>
      <path d="M45 94V56h10v38z" fill="#31458f" /><rect x="33" y="90" width="34" height="8" rx="4" fill="#1b2a63" /><circle cx="50" cy="36" r="34" fill="#fff3b0" opacity="0.6" /><path d="M29 18h42l-6 40H35z" fill="#ffd257" /><path d="M24 20 50 2l26 18z" fill="#31458f" /><rect x="32" y="55" width="36" height="7" rx="3" fill="#31458f" /><Muka y={38} s={0.75} />
    </>
  ),
  nanas: (
    <>
      <path d="M50 42Q26 36 20 14q17 1 24 12-3-15 6-25 9 10 6 25 7-11 24-12-6 22-30 28z" fill="#2f9e68" /><ellipse cx="50" cy="67" rx="28" ry="31" fill="#ffc93c" /><path d="M27 50 62 95M40 38l36 44M73 50 38 95M60 38 24 82" stroke="#e8a51f" strokeWidth="2.600" /><Muka y={67} s={0.85} />
    </>
  ),
  roket: (
    <>
      <path d="M37 76h26q0 14-13 24-13-10-13-24z" fill="#f7b718" /><path d="M43 76h14q0 8-7 14-7-6-7-14z" fill="#f26d8d" /><path d="M28 52 8 80v10l22-12zM72 52l20 28v10L70 78z" fill="#3f7fd6" /><path d="M50 2q24 22 24 52l-4 26H30l-4-26Q26 24 50 2z" fill="#fff" /><path d="M50 2q15 13 21 32H29Q35 15 50 2z" fill="#e0476d" /><circle cx="50" cy="54" r="18" fill="#9fdcf0" stroke="#31458f" strokeWidth="3.500" /><Muka y={54} s={0.62} />
    </>
  ),
  rumahpohon: (
    <>
      <path d="M36 98q8-22 5-48h18q-3 26 5 48z" fill="#8a5f35" /><circle cx="20" cy="42" r="19" fill="#4fae72" /><circle cx="80" cy="42" r="19" fill="#4fae72" /><circle cx="50" cy="25" r="25" fill="#6cc488" /><circle cx="30" cy="26" r="16" fill="#6cc488" /><circle cx="70" cy="26" r="16" fill="#6cc488" />
      <path d="M67 74v24M79 74v24M67 82h12M67 90h12" stroke="#6b4a2b" strokeWidth="3" /><rect x="24" y="46" width="52" height="28" fill="#fbdcb0" /><path d="M16 48 50 22l34 26z" fill="#e0476d" /><rect x="15" y="72" width="70" height="7" rx="3.500" fill="#6b4a2b" /><Muka y={60} s={0.78} />
    </>
  ),
  stroberi: (
    <>
      <path d="M50 98C20 84 8 56 18 38q32-16 64 0c10 18-2 46-32 60z" fill="#e0476d" /><path d="M24 52v5M76 52v5M33 78v4M67 78v4M50 86v4M50 40v3" stroke="#ffd257" strokeWidth="3.600" strokeLinecap="round" /><path d="M50 40q-18 4-28-8 12-9 23-4l5-16 5 16q11-5 23 4-10 12-28 8z" fill="#2f9e68" /><Muka y={63} s={0.88} />
    </>
  ),
  ketupat: (
    <>
      <path d="M50 12V0M50 90q-8 4-12 10M50 90q8 4 12 10" stroke="#2f9e68" strokeWidth="4" strokeLinecap="round" fill="none" /><path d="M50 6 94 50 50 94 6 50z" fill="#8fd6a0" /><path d="m50 6 11 11-44 44L6 50zM72 28l11 11-44 44-11-11z" fill="#4fae72" /><path d="m50 6 44 44-11 11-44-44zM28 28l44 44-11 11-44-44z" fill="#2f9e68" opacity="0.45" /><path d="M50 27 73 50 50 73 27 50z" fill="#d9f2c4" /><Muka y={50} s={0.72} />
    </>
  ),
  capung: (
    <>
      <g fill="#e6f7fd" stroke="#8fcbe6" strokeWidth="2"><ellipse cx="24" cy="42" rx="25" ry="9" transform="rotate(14 24 42)" /><ellipse cx="76" cy="42" rx="25" ry="9" transform="rotate(-14 76 42)" /><ellipse cx="27" cy="58" rx="22" ry="8" transform="rotate(-12 27 58)" /><ellipse cx="73" cy="58" rx="22" ry="8" transform="rotate(12 73 58)" /></g>
      <rect x="44" y="38" width="12" height="60" rx="6" fill="#3f9fb4" /><path d="M45 62h10M45 74h10M45 86h10" stroke="#b9ecf6" strokeWidth="3" /><circle cx="50" cy="26" r="20" fill="#5fc3d8" /><path d="M42 8 36-2M58 8l6-10" stroke="#3f9fb4" strokeWidth="3" strokeLinecap="round" /><Muka y={27} s={0.75} />
    </>
  ),
  kaktus: (
    <>
      <path d="M36 66H24a9 9 0 0 1-9-9V46M64 58h12a9 9 0 0 0 9-9V36" stroke="#4fae72" strokeWidth="13" strokeLinecap="round" fill="none" /><path d="M32 86V30a18 18 0 0 1 36 0v56z" fill="#4fae72" /><path d="M40 72v6M60 72v6M50 66v5M38 24v5M62 24v5M15 50v4M85 40v4" stroke="#d9f2c4" strokeWidth="2.600" strokeLinecap="round" />
      {putar(5, (r) => <circle cx="50" cy="3" r="6" fill="#f26d8d" transform={`rotate(${r} 50 10)`} />)}<circle cx="50" cy="10" r="4.500" fill="#ffd257" /><path d="M24 80h52l-6 18H30z" fill="#e08a4b" /><rect x="21" y="77" width="58" height="8" rx="4" fill="#c9671a" /><Muka y={50} s={0.8} />
    </>
  ),
}
export const GambarHiasan = ({ siapa }: { siapa: NamaHiasan }) => GAMBAR[siapa]

export const Hiasan = ({ siapa }: { siapa: NamaHiasan }) => <svg className="tokoh" viewBox="-4 -4 108 108" aria-hidden="true">{GAMBAR[siapa]}</svg>

/** Kado berwajah untuk tombol hadiah. */
export const Kado = ({ className = '' }: { className?: string }) => (
  <svg className={`tokoh ${className}`} viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 32C26 34 18 8 34 6c14 0 16 14 16 26 0-12 2-26 16-26 16 2 8 28-16 26z" fill="#ffd257" stroke="#e8a51f" strokeWidth="3" /><rect x="11" y="46" width="78" height="50" rx="9" fill="#f26d8d" /><path d="M43 46h14v50H43z" fill="#ffd257" /><rect x="4" y="30" width="92" height="21" rx="8" fill="#e0476d" /><path d="M43 30h14v21H43z" fill="#f7b718" /><circle cx="50" cy="74" r="19" fill="#ffe59a" /><Muka y={74} s={0.72} />
  </svg>
)

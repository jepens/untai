import { useId, type ReactNode } from 'react'
import { Mata, Mulut, Pipi, type Raut } from './Wajah'

/**
 * Teman-teman manyar, satu untuk tiap surah. Semua digambar sebagai kepala di kotak 100 x 100, menghadap depan.
 * Telinga, belalai, dan lehernya boleh keluar kotak: justru itu lucunya waktu mereka masuk sarang.
 */
const GAMBAR = {
  kucing: (r) => (
    <>
      <path d="M17 48 16 13q1-6 7-3l24 16zM83 48l1-35q-1-6-7-3L53 26z" fill="#f2963a" />
      <path d="M24 34 23 19l13 9zM76 34l1-15-13 9z" fill="#f9b9c6" />
      <ellipse cx="50" cy="57" rx="38" ry="33" fill="#f2963a" />
      <path d="M50 24v13M39 26l3 10M61 26l-3 10M12 56h10M14 67h9M88 56H78M86 67h-9" stroke="#c9671a" strokeWidth="4.5" strokeLinecap="round" />
      <ellipse cx="50" cy="71" rx="17" ry="13" fill="#fff1dc" />
      <path d="M45 62h10l-5 6z" fill="#e0476d" />
      <Mata raut={r} y={53} jarak={18} />
      <Pipi y={66} jarak={27} />
      <Mulut raut={r} y={71} />
    </>
  ),
  kelinci: (r) => (
    <>
      <path d="M36 42C24 32 17 4 28-6c12-6 18 22 18 44zM56 40c2-18 8-34 17-33 5 1 6 6 5 11 8-1 13 4 11 9-4 9-20 14-25 17z" fill="#f7f2fc" />
      <path d="M36 32C30 22 26 6 31 1c6-1 9 16 9 30zM62 34c3-10 7-18 10-18 3 2 0 9-2 13z" fill="#f9b9c6" />
      <ellipse cx="50" cy="61" rx="34" ry="30" fill="#f7f2fc" />
      <ellipse cx="50" cy="73" rx="15" ry="11" fill="#fff" />
      <path d="M46 64q4-3 8 0-1 4-4 5-3-1-4-5z" fill="#e0476d" />
      <Mata raut={r} y={57} jarak={16} />
      <Pipi y={69} jarak={24} />
      <Mulut raut={r} y={72} />
      {r === 'senang' && <path d="M46 72h8v5h-8zM50 72v5" fill="#fff" stroke="#d8cfe6" />}
    </>
  ),
  ayam: (r) => (
    <>
      <path d="M31 30c-6-10 2-19 10-14 0-12 17-13 18-1 9-5 17 4 10 15z" fill="#d6304f" />
      <path d="M16 66q-4 26 4 34l9-7 9 9 12-8 12 8 9-9 9 7q8-8 4-34z" fill="#f7b718" />
      <circle cx="50" cy="55" r="33" fill="#e2783c" />
      <path d="M45 72c-7 4-5 16 0 17 4 0 5-4 5-8 0 4 1 8 5 8 5-1 7-13 0-17z" fill="#d6304f" />
      {r === 'senang' && <path d="M41 63q9 18 18 0z" fill="#d98a06" />}
      <path d="M37 61q13-14 26 0-13 9-26 0z" fill="#ffd257" />
      <Mata raut={r} y={48} jarak={16} />
      <Pipi y={62} jarak={23} />
    </>
  ),
  domba: (r) => (
    <>
      <path d="M22 56C8 48 0 56 2 63c3 7 14 7 21 2zM78 56c14-8 22 0 20 7-3 7-14 7-21 2z" fill="#d99e78" />
      <g fill="#fff6e3">
        {[[50, 21], [30, 26], [70, 26], [17, 43], [83, 43], [19, 63], [81, 63], [31, 78], [69, 78]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="15" />)}
      </g>
      <ellipse cx="50" cy="59" rx="27" ry="29" fill="#f0c49c" />
      <g fill="#fff6e3"><circle cx="39" cy="32" r="10" /><circle cx="61" cy="32" r="10" /><circle cx="50" cy="29" r="12" /></g>
      <ellipse cx="50" cy="68" rx="4.5" ry="3" fill="#a8623f" />
      <Mata raut={r} y={56} jarak={13} r={5} />
      <Pipi y={67} jarak={18} />
      <Mulut raut={r} y={73} l={5} />
    </>
  ),
  kurakura: (r) => (
    <>
      <path d="M6 82Q4 12 50 12t44 70q-44 12-88 0z" fill="#2f8f5b" />
      <path d="M50 12v22M50 34 30 44M50 34l20 10M30 44l-19-6M70 44l19-6M30 44l-8 34M70 44l8 34" stroke="#1c6a41" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="64" r="28" fill="#a6d886" />
      <Mata raut={r} y={60} jarak={13} />
      <Pipi y={72} jarak={19} />
      <Mulut raut={r} y={71} />
    </>
  ),
  jerapah: (r) => (
    <>
      <path d="M36 66h28l5 124H31z" fill="#f9cb4e" />
      <path d="M38 92l10-3 2 11-12 3zM55 104l10-2 1 12-10 1zM36 118l12-2 1 13-13 1zM54 134l11-2 1 12-11 2z" fill="#b8692a" />
      <path d="M41 24 38 7M59 24l3-17" stroke="#d99a2b" strokeWidth="6" strokeLinecap="round" />
      <circle cx="37.5" cy="5" r="6" fill="#7c4420" /><circle cx="62.5" cy="5" r="6" fill="#7c4420" />
      <path d="M27 36C14 24 5 28 6 34c2 7 13 12 22 9zM73 36c13-12 22-8 21-2-2 7-13 12-22 9z" fill="#f9cb4e" />
      <ellipse cx="50" cy="45" rx="27" ry="28" fill="#f9cb4e" />
      <path d="M33 27q7-6 12-1-1 8-9 7zM66 26q6 3 6 9-6 2-9-3z" fill="#b8692a" />
      <ellipse cx="50" cy="67" rx="23" ry="17" fill="#fdeab8" />
      <circle cx="43" cy="60" r="2" fill="#b8692a" /><circle cx="57" cy="60" r="2" fill="#b8692a" />
      <Mata raut={r} y={44} jarak={16} />
      <Pipi y={57} jarak={23} />
      <Mulut raut={r} y={68} />
    </>
  ),
  hantu: (r) => (
    <>
      <path d="M17 44 13 9q14 3 25 14zM83 44l4-35q-14 3-25 14z" fill="#7857b3" />
      <ellipse cx="50" cy="58" rx="37" ry="37" fill="#8d6cc8" />
      <path d="M50 28q-7 8 0 16 7-8 0-16z" fill="#7857b3" />
      <circle cx="34" cy="53" r="17" fill="#f1e8fd" /><circle cx="66" cy="53" r="17" fill="#f1e8fd" />
      <path d="M33 82q5 6 9 0M46 86q4 6 9 0M58 82q5 6 9 0" stroke="#cdb7f0" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {r === 'senang' && <path d="M45 68q5 11 10 0z" fill="#d98a06" />}
      <path d="M43 62q7-6 14 0l-7 11z" fill="#f7b718" />
      <Mata raut={r} y={53} jarak={16} r={7.5} />
    </>
  ),
  bebek: (r) => (
    <>
      <path d="M50 26c-4-12-14-12-13-20 7 0 11 4 13 9 1-7 7-11 13-9-1 8-8 9-9 20z" fill="#f4bf1d" />
      <circle cx="50" cy="55" r="34" fill="#ffdc55" />
      {r === 'senang' && <path d="M35 66q15 26 30 0z" fill="#c4571a" />}
      <path d="M31 65c2-9 11-6 19-10 8 4 17 1 19 10-6 7-32 7-38 0z" fill="#f28a2a" />
      <circle cx="45" cy="61" r="1.6" fill="#b04c12" /><circle cx="55" cy="61" r="1.6" fill="#b04c12" />
      <Mata raut={r} y={46} jarak={16} />
      <Pipi y={58} jarak={25} />
    </>
  ),
  panda: (r) => (
    <>
      <circle cx="21" cy="27" r="14" fill="#343a57" /><circle cx="79" cy="27" r="14" fill="#343a57" />
      <ellipse cx="50" cy="57" rx="38" ry="34" fill="#fff" />
      <ellipse cx="32" cy="55" rx="11" ry="13.5" fill="#343a57" transform="rotate(24 32 55)" /><ellipse cx="68" cy="55" rx="11" ry="13.5" fill="#343a57" transform="rotate(-24 68 55)" />
      <path d="M44 65q6-4 12 0-2 5-6 6-4-1-6-6z" fill="#343a57" />
      <Mata raut={r} y={53} jarak={17} r={6} terang />
      <Pipi y={71} jarak={25} />
      <Mulut raut={r} y={75} l={5} />
    </>
  ),
  unta: (r) => (
    <>
      <path d="M46 116C46 62 58 34 80 34s32 28 32 82z" fill="#c98d47" />
      <path d="M57 62Q62 27 80 27t25 35q-24 11-48 0z" fill="#d6304f" />
      <path d="m59 58 8 6 7-6 7 6 7-6 7 6 8-6" stroke="#f7b718" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" fill="none" />
      <path d="M17 58q8 26 8 58h38q-8-34-2-62z" fill="#dba85f" />
      <path d="M20 20C10 4 0 10 3 18c2 7 8 10 16 10zM58 20c10-16 20-10 17-2-2 7-8 10-16 10z" fill="#dba85f" />
      <path d="M14 38Q12 6 39 6t25 32l4 24H10z" fill="#e9bd7a" />
      <path d="M28 12c-6-10 4-13 7-9 1-6 9-6 9 0 5-3 11 2 6 9q-11-4-22 0z" fill="#8f5a28" />
      <ellipse cx="39" cy="62" rx="31" ry="19" fill="#fae6c4" />
      <path d="M29 54q4 0 5 4M49 54q-4 0-5 4" stroke="#8f5a28" strokeWidth="3" strokeLinecap="round" fill="none" />
      <g transform="translate(-11)">
        <Mata raut={r} y={35} jarak={13} r={6} />
        {(r === 'biasa' || r === 'bingung') && <path d="M29 34.5q8-11 16 0zM55 34.5q8-11 16 0z" fill="#c98d47" />}
        <Pipi y={53} jarak={25} />
        <Mulut raut={r} y={65} l={7} />
      </g>
    </>
  ),
  gajah: (r) => (
    <>
      <path d="M34 26C10 10-10 26-8 48c2 22 22 32 40 20zM66 26c24-16 44 0 42 22-2 22-22 32-40 20z" fill="#8ba6d6" />
      <path d="M30 34C14 24 1 32 2 48c2 14 14 20 26 14zM70 34c16-10 29-2 28 14-2 14-14 20-26 14z" fill="#f6bccb" />
      <ellipse cx="50" cy="50" rx="33" ry="33" fill="#a4bce4" />
      <path d="M46 18q3-10 0-14M54 18q-1-8 4-12" stroke="#7189bd" strokeWidth="3" strokeLinecap="round" fill="none" />
      {r === 'senang' ? <path d="M33 68q17 24 34 0z" fill="#7c1d3a" /> : <path d="M34 68q16 14 32 0" className="garis-wajah" stroke="#1b2a63" />}
      <path d="M50 58c-1 16-2 28 6 35 7 5 14 0 13-7" stroke="#8ba6d6" strokeWidth="16" strokeLinecap="round" fill="none" />
      <path d="M44 68q6 3 12 0M44 77q6 3 12-1" stroke="#7189bd" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <Mata raut={r} y={47} jarak={18} />
      <Pipi y={60} jarak={25} />
    </>
  ),
  singa: (r) => (
    <>
      <g fill="#b9561a">{Array.from({ length: 13 }, (_, i) => <circle key={i} cx={50 + 37 * Math.sin((i * 2 * Math.PI) / 13)} cy={54 - 37 * Math.cos((i * 2 * Math.PI) / 13)} r="13" />)}</g>
      <circle cx="50" cy="54" r="38" fill="#d2701f" />
      <circle cx="26" cy="29" r="10.500" fill="#f9c65a" /><circle cx="74" cy="29" r="10.500" fill="#f9c65a" /><circle cx="26" cy="29" r="5" fill="#f3a08a" /><circle cx="74" cy="29" r="5" fill="#f3a08a" />
      <ellipse cx="50" cy="56" rx="30" ry="29" fill="#f9c65a" />
      <path d="M50 24q-9-9-2-17 1 7 6 9 1-5 6-6-1 8-10 14z" fill="#d2701f" />
      <ellipse cx="50" cy="71" rx="16" ry="12" fill="#fff1dc" />
      <path d="M43 61q7-3 14 0-2 6-7 7-5-1-7-7z" fill="#8a3d1c" />
      <Mata raut={r} y={52} jarak={15} />
      <Pipi y={65} jarak={22} />
      <Mulut raut={r} y={71} />
    </>
  ),
  pinguin: (r) => (
    <>
      <path d="M48 22c-7-6-6-15 1-19 0 5 2 7 5 8 0-4 2-6 6-7 1 8-2 14-7 18z" fill="#2c4166" />
      <ellipse cx="50" cy="58" rx="38" ry="40" fill="#2c4166" />
      <g fill="#fff"><circle cx="35" cy="53" r="17" /><circle cx="65" cy="53" r="17" /><ellipse cx="50" cy="69" rx="29" ry="22" /></g>
      {r === 'senang' && <path d="M40 64q10 19 20 0z" fill="#c4571a" />}
      <path d="M38 62q12-11 24 0-12 9-24 0z" fill="#f7a21b" />
      <Mata raut={r} y={51} jarak={15} />
      <Pipi y={65} jarak={23} />
      <path d="M11 82q39 17 78 0l3 12q-42 17-84 0z" fill="#d6304f" /><path d="M24 87l-3 11M37 90l-2 11M50 91v11M63 90l2 11M76 87l3 11" stroke="#f08aa0" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  koala: (r) => (
    <>
      <circle cx="14" cy="36" r="20" fill="#a7a3b8" /><circle cx="86" cy="36" r="20" fill="#a7a3b8" />
      <circle cx="16" cy="38" r="12" fill="#f8d3de" /><circle cx="84" cy="38" r="12" fill="#f8d3de" />
      <ellipse cx="50" cy="57" rx="35" ry="34" fill="#bcb8cb" />
      <path d="M40 25q3-8 6-1 4-10 7 0 4-6 7 2-10 6-20-1z" fill="#d8d5e2" />
      <ellipse cx="50" cy="80" rx="19" ry="11" fill="#e3e0ea" />
      <ellipse cx="50" cy="60" rx="8.500" ry="12" fill="#343a57" /><ellipse cx="47" cy="54" rx="2.200" ry="3.500" fill="#fff" opacity="0.550" />
      <Mata raut={r} y={50} jarak={20} />
      <Pipi y={65} jarak={25} />
      <Mulut raut={r} y={75} l={5} />
    </>
  ),
  rusa: (r) => (
    <>
      <path d="M38 24C30 16 31 4 25-7M32 10 19 5M62 24c8-8 7-20 13-31M68 10l13-5" stroke="#8a5a30" strokeWidth="5.500" strokeLinecap="round" fill="none" />
      <path d="M26 40C14 26 1 29 2 36c2 9 14 14 25 12zM74 40c12-14 25-11 24-4-2 9-14 14-25 12z" fill="#c07c45" /><path d="M22 41C15 34 9 33 8 36c1 5 8 8 15 8zM78 41c7-7 13-8 14-5-1 5-8 8-15 8z" fill="#f6c3b4" />
      <path d="M22 46a28 27 0 0 1 56 0q0 14-6 26-8 16-22 16T28 72q-6-12-6-26z" fill="#d9955c" />
      <path d="M50 20q-9 9 0 24 9-15 0-24z" fill="#c07c45" />
      <g fill="#fff3df"><circle cx="35" cy="31" r="3" /><circle cx="65" cy="31" r="3" /><circle cx="29" cy="39" r="2.300" /><circle cx="71" cy="39" r="2.300" /></g>
      <ellipse cx="50" cy="71" rx="20" ry="18" fill="#fbe6cc" />
      <ellipse cx="50" cy="62" rx="7.500" ry="5.500" fill="#4a2a1c" /><ellipse cx="47.500" cy="60" rx="2.200" ry="1.400" fill="#fff" opacity="0.600" />
      <Mata raut={r} y={48} jarak={17} r={6} />
      <Pipi y={60} jarak={22} />
      <Mulut raut={r} y={72} l={5} />
    </>
  ),
} satisfies Record<string, (raut: Raut) => ReactNode>
export type NamaHewan = keyof typeof GAMBAR

/** Warna kaki depan yang berpegangan di tepi keranjang. */
const KAKI: Record<NamaHewan, string> = {
  kucing: '#fff1dc', kelinci: '#f7f2fc', ayam: '#f7b718', domba: '#d99e78', kurakura: '#a6d886', jerapah: '#7c4420',
  hantu: '#f7b718', bebek: '#f28a2a', panda: '#343a57', unta: '#8f5a28', gajah: '#a4bce4',
  singa: '#f9c65a', pinguin: '#f7a21b', koala: '#a7a3b8', rusa: '#7a4a28',
}

export const KepalaHewan = ({ siapa, raut }: { siapa: NamaHewan; raut: Raut }) => GAMBAR[siapa](raut)

/** Hewan yang mengintip dari balik tepi. Sisi bawah gambarnya menempel di tepi itu, kakinya berpegangan. */
export function Hewan({ siapa, raut = 'biasa', className = '' }: { siapa: NamaHewan; raut?: Raut; className?: string }) {
  const id = useId()
  return (
    <svg className={`tokoh hewan ${className}`} viewBox="-10 -12 120 110" aria-hidden="true">
      <clipPath id={id}><rect x="-40" y="-60" width="180" height="158" /></clipPath>
      <g clipPath={`url(#${id})`}><KepalaHewan siapa={siapa} raut={raut} /></g>
      <g fill={KAKI[siapa]}><rect x="5" y="86" width="22" height="19" rx="9.5" /><rect x="73" y="86" width="22" height="19" rx="9.5" /></g>
    </svg>
  )
}

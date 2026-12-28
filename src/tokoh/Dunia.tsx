import type { ReactNode } from 'react'
import type { NamaHewan } from './Hewan'
import { Kupu, Lebah, Sentuh } from './Hiasan'
import { Awan, Bulan, Matahari } from './Langit'
import { TERANG_MOTIF } from './warna'

type Letak = { x: number; y: number; s?: number }
const di = ({ x, y, s = 1 }: Letak) => `translate(${x} ${y}) scale(${s})`

const Pohon = ({ daun = '#6cc488', tua = '#4fae72', ...l }: Letak & { daun?: string; tua?: string }) => (
  <g transform={di(l)}><path d="M-4 0V-26H4V0z" fill="#a9764a" /><circle cx="-12" cy="-30" r="14" fill={tua} /><circle cx="12" cy="-32" r="14" fill={tua} /><circle cy="-42" r="18" fill={daun} /></g>
)
const Cemara = ({ w, ...l }: Letak & { w: string }) => <g transform={di(l)}><path d="M-3 0V-10H3V0z" fill="#7a5a9a" /><path d="M0-72 15-46H8L21-24H11L26-6H-26L-11-24H-21L-8-46H-15z" fill={w} /></g>
const Bunga = ({ w, ...l }: Letak & { w: string }) => (
  <g transform={di(l)}><path d="M0 0v14" stroke="#2f9e68" strokeWidth="2.500" strokeLinecap="round" />{[0, 72, 144, 216, 288].map((r) => <circle key={r} cy="-5" r="4" fill={w} transform={`rotate(${r})`} />)}<circle r="3" fill="#fff3c2" /></g>
)
const BungaMatahari = (l: Letak) => (
  <g transform={di(l)}><path d="M0 8V-22" stroke="#5f8a2e" strokeWidth="4" strokeLinecap="round" /><path d="M0-4q-14 0-16-11 13-1 16 11zM0 0Q12-1 15-11 3-11 0 0z" fill="#79a53c" /><g transform="translate(0 -34)">{[0, 45, 90, 135].map((r) => <ellipse key={r} rx="5" ry="16" fill="#ffc52e" transform={`rotate(${r})`} />)}<circle r="8" fill="#8a4f1d" /><circle r="4" fill="#a9672b" /></g></g>
)
const Palem = (l: Letak) => (
  <g transform={di(l)}><path d="M-4 0q-6-34 6-66l6 2Q-2-30 5 0z" fill="#b07c46" /><path d="M5-66q-26-16-38 6 18-10 38-6zM5-66q-14-26-36-18 22 2 36 18zM5-66q26-16 38 6-18-10-38-6zM5-66q12-26 34-18-22 2-34 18zM5-66q2 14-8 24-2-14 8-24zM5-66q12 6 14 22-12-6-14-22z" fill="#3fa36b" /><circle cx="2" cy="-62" r="4" fill="#8a5429" /><circle cx="9" cy="-62" r="4" fill="#8a5429" /></g>
)
const Rumput = ({ w, ...l }: Letak & { w: string }) => <path transform={di(l)} d="M-10 0q-1-10-5-14 7 3 8 11 0-12 6-20 1 10 0 20 3-9 9-13-3 7-4 16z" fill={w} />
const Batu = (l: Letak) => <g transform={di(l)}><path d="M-18 0q0-16 14-17Q8-18 12-9q8 0 8 9z" fill="#b9c3cf" /><path d="M-10-9q3-5 8-5" stroke="#e2e8ef" strokeWidth="3" strokeLinecap="round" fill="none" /></g>
const Pagar = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g transform={`translate(${x} ${y})`} fill="#fff"><path d={`M-4-20H${n * 15}v4H-4zM-4-9H${n * 15}v4H-4z`} />{Array.from({ length: n }, (_, i) => <path key={i} d={`M${i * 15} 0v-24l5-6 5 6V0z`} />)}</g>
)

/** Pemandangan tiap dunia, 400 x 170, bersambung di kiri dan kanannya. Yang jauh pucat, yang dekat berwarna. */
const PEMANDANGAN: Record<NamaHewan, ReactNode> = {
  kucing: (
    <>
      <path d="M0 96Q100 50 200 92T400 96v74H0z" fill="#cfeec9" /><path d="M0 128q100-24 200 0t200 0v42H0z" fill="#a4dca4" />
      <Pohon x={330} y={120} s={1.050} daun="#f7a8c0" tua="#ee86a6" /><Pohon x={44} y={118} s={0.850} />
      <g transform="translate(232 128)"><path d="M-34 0v-42h68V0z" fill="#fff" /><path d="M-44-40 0-78l44 38z" fill="#ef7a5e" /><path d="M18-62v-16h10v24z" fill="#c95a45" /><path d="M-8 0v-20a9 9 0 0 1 18 0V0z" fill="#8a5f35" /><rect x="-27" y="-32" width="14" height="14" rx="3" fill="#8ed3ea" /><path d="M-20-32v14M-27-25h14" stroke="#fff" strokeWidth="2" /></g>
      <Pagar x={82} y={150} n={6} /><Pagar x={286} y={152} n={7} />
      <g transform="translate(196 152)"><circle r="12" fill="#7fc4ef" /><path d="M-11-3q11-9 22 0M-11 4Q0-5 11 4M-4-11q-8 11 2 22M5-11q8 11-1 22" stroke="#4a94c9" strokeWidth="2" fill="none" /><path d="M10 7q10 8 22 3" stroke="#7fc4ef" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      <Bunga x={24} y={148} w="#f26d8d" s={1.200} /><Bunga x={56} y={152} w="#fff" /><Bunga x={256} y={150} w="#ffc93c" s={1.100} /><Bunga x={276} y={154} w="#9c88dd" />
    </>
  ),
  kelinci: (
    <>
      <path d="M0 100Q100 60 200 98T400 100v70H0z" fill="#ffe3b0" /><path d="M0 122q100-26 200 0t200 0v48H0z" fill="#d3e8a0" />
      <Pohon x={300} y={120} s={0.950} daun="#a9d468" tua="#8abf4c" /><Pohon x={150} y={122} s={0.600} daun="#a9d468" tua="#8abf4c" />
      <g transform="translate(232 126)"><path d="M-20 0v-28h40V0z" fill="#fff3dc" /><path d="M-32-26C-32-66 32-66 32-26z" fill="#ef7a5e" /><circle cx="-12" cy="-38" r="5" fill="#fff" /><circle cx="9" cy="-44" r="6" fill="#fff" /><circle cx="20" cy="-32" r="3.500" fill="#fff" /><path d="M-6 0v-12a6 6 0 0 1 12 0V0z" fill="#8a5f35" /></g>
      <path d="M0 146q100-14 200 0t200 0v24H0z" fill="#d99a63" />
      {[[18, 154], [58, 158], [128, 152], [168, 156], [212, 152], [252, 157], [296, 154], [338, 158], [380, 154]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}><path d="M0-6q-8-6-9-17 7 4 9 12 0-12 3-18 4 8 0 18 4-7 9-9-1 9-9 14z" fill="#4fae72" /><path d="M-8 2q0-9 8-9t8 9l-3 14H-5z" fill="#f58634" /><path d="M-6 1h5M1 6h5" stroke="#cf6414" strokeWidth="2" strokeLinecap="round" /></g>
      ))}
    </>
  ),
  ayam: (
    <>
      <g transform="translate(130 104)"><path d="M-60 0a60 60 0 0 1 120 0z" fill="#ffdf8a" /><path d="M-40 0a40 40 0 0 1 80 0z" fill="#ffc93c" /></g>
      <path d="M0 98Q100 74 200 100T400 98v72H0z" fill="#ffd0a0" /><path d="M0 126q100-24 200 0t200 0v44H0z" fill="#bcd98a" />
      <g transform="translate(262 130)"><path d="M-42 0v-44l20-26h44l20 26V0z" fill="#e2574c" /><path d="M-48-42-24-74h48l24 32" stroke="#fff" strokeWidth="6" fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d="M-17 0v-30h34V0z" fill="#b5392f" /><path d="M-17 0v-30h34V0zM-17 0l34-30M17 0l-34-30" stroke="#fff" strokeWidth="3.500" fill="none" /><circle cy="-50" r="7" fill="#fff3dc" /></g>
      <g transform="translate(188 122)"><path d="M-6 0-3-52h6L6 0z" fill="#fff" /><g fill="#5fa8d6">{[20, 110, 200, 290].map((r) => <path key={r} d="M-3-52-9-82H1z" transform={`rotate(${r} 0 -52)`} />)}</g><circle cy="-52" r="4" fill="#f7b718" /></g>
      <g transform="translate(150 150) scale(.8)"><path d="M-26 0q-2-28 26-28T26 0z" fill="#ffd257" /><path d="M-18-4q0-14 6-18M-4-3q-2-14 2-22M10-4q2-12-2-20" stroke="#d9a21b" strokeWidth="2.500" fill="none" strokeLinecap="round" /></g>
      <Pagar x={90} y={154} n={6} /><Rumput x={24} y={158} w="#6cae4a" /><Rumput x={258} y={160} w="#6cae4a" /><Rumput x={356} y={158} w="#6cae4a" s={1.200} /><Bunga x={386} y={150} w="#fff" />
    </>
  ),
  domba: (
    <>
      <path d="M0 80Q100 20 200 76T400 80v90H0z" fill="#d2f2d0" /><path d="M0 112Q80 56 200 108t200 4v58H0z" fill="#aee3ae" /><path d="M0 138q100-30 200 0t200 0v32H0z" fill="#85d097" />
      <Pohon x={60} y={108} s={0.800} /><Pohon x={88} y={104} s={0.600} daun="#a9d468" tua="#8abf4c" /><Pohon x={350} y={134} s={1.150} />
      {[[214, 118, 1], [262, 128, 0.800], [140, 130, 0.750]].map(([x, y, s]) => (
        <g key={x} transform={di({ x, y, s })}><path d="M-9 4v9M8 4v9" stroke="#8a5f35" strokeWidth="3.500" strokeLinecap="round" /><path d="M-16 2a8 8 0 0 1 0-14 9 9 0 0 1 14-5 9 9 0 0 1 14 5 8 8 0 0 1 0 14q-14 6-28 0z" fill="#fff" /><ellipse cx="17" cy="-7" rx="7" ry="8" fill="#e9b98f" /><circle cx="19" cy="-8" r="1.500" fill="#1b2a63" /></g>
      ))}
      <Bunga x={22} y={148} w="#f26d8d" /><Bunga x={110} y={152} w="#ffc93c" s={1.200} /><Bunga x={186} y={150} w="#fff" s={1.100} /><Bunga x={236} y={154} w="#9c88dd" /><Bunga x={300} y={150} w="#f26d8d" s={1.200} /><Bunga x={384} y={152} w="#fff" />
    </>
  ),
  kurakura: (
    <>
      <path d="M216 92q24-30 52-8 18-12 34 8z" fill="#9fd9b8" /><path d="M0 90h400v80H0z" fill="#86d6e8" /><path d="M0 102q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0M0 118q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0 25 0" stroke="#c8f0f7" strokeWidth="3" fill="none" />
      <g transform="translate(176 100)"><path d="M-30 0h60l-10 15h-40z" fill="#e2574c" /><path d="M-1-54V0" stroke="#8a5f35" strokeWidth="3.500" /><path d="M3-52q30 20 26 46H3z" fill="#fff" /><path d="M3-36h21M3-20h26" stroke="#5fc3d8" strokeWidth="5" /><path d="M-5-46q-20 16-20 40h20z" fill="#ffd257" /></g>
      <path d="M0 138q100-22 200-4t200 4v32H0z" fill="#fbe3ad" /><path d="M0 138q100-22 200-4t200 4" stroke="#fff" strokeWidth="5" fill="none" />
      <Palem x={296} y={142} s={1.100} />
      <path transform="translate(218 156) rotate(14)" d="m0-13 4 8 9 1-6.500 6 2 9L0 7l-8.500 4 2-9L-13-4l9-1z" fill="#f58a6b" stroke="#f58a6b" strokeWidth="3" strokeLinejoin="round" />
      <g transform="translate(276 156)"><path d="M-13-2-19-9M13-2l6-7M-10 5l-6 4M10 5l6 4" stroke="#e2574c" strokeWidth="3" strokeLinecap="round" /><circle cx="-20" cy="-11" r="4.500" fill="#e2574c" /><circle cx="20" cy="-11" r="4.500" fill="#e2574c" /><ellipse rx="14" ry="10" fill="#ef7a5e" /><circle cx="-4.500" cy="-2" r="2" fill="#1b2a63" /><circle cx="4.500" cy="-2" r="2" fill="#1b2a63" /><path d="M-3 3q3 3 6 0" stroke="#1b2a63" strokeWidth="1.800" fill="none" strokeLinecap="round" /></g>
      <g transform="translate(36 156)"><path d="M-12 6C-14-14 14-14 12 6z" fill="#f7a8c0" /><path d="M0-9V5M-6-7l2 12M6-7 4 5" stroke="#e0708f" strokeWidth="2" strokeLinecap="round" /></g>
      <g transform="translate(166 160)"><path d="M-14 6-10-12h20l4 18z" fill="#5fc3d8" /><path d="M-10-12Q0-26 10-12" stroke="#31458f" strokeWidth="2.500" fill="none" /></g>
    </>
  ),
  jerapah: (
    <>
      <circle cx="236" cy="66" r="34" fill="#ffc861" opacity="0.750" />
      <path d="M0 106Q100 78 200 104T400 106v64H0z" fill="#f7d68e" /><path d="M0 134q100-20 200 0t200 0v36H0z" fill="#ecbe63" />
      {[[116, 132, 1.150], [300, 128, 0.900], [212, 110, 0.500]].map(([x, y, s]) => (
        <g key={x} transform={di({ x, y, s })}><path d="M-4 0q4-26-14-46l5-3Q-2-38 0-28q3-14 16-22l3 4Q4-32 6 0z" fill="#8a5f35" /><path d="M-46-46q4-18 30-18 10-10 26-4 26-4 34 16 4 8-10 8h-70q-12 0-10-2z" fill="#8fb54a" /><path d="M-30-56q14-10 30-4 16-8 30 4" stroke="#b3d36c" strokeWidth="5" fill="none" strokeLinecap="round" /></g>
      ))}
      <Batu x={150} y={152} /><Batu x={172} y={156} s={0.600} />
      {[[20, 158, 1.200], [116, 160, 1], [232, 156, 1.300], [276, 160, 1], [382, 158, 1.200]].map(([x, y, s]) => <Rumput key={x} x={x} y={y} s={s} w="#c98f2c" />)}
      <Bunga x={48} y={154} w="#ef7a5e" /><Bunga x={302} y={154} w="#fff" /><Bunga x={358} y={156} w="#ef7a5e" s={0.900} />
    </>
  ),
  hantu: (
    <>
      <path d="M0 104Q100 66 200 100T400 104v66H0z" fill="#d6ccf6" />
      {[[20, 116, 0.900], [66, 112, 1.200], [150, 110, 0.800], [250, 112, 1], [300, 108, 1.300], [372, 114, 1]].map(([x, y, s]) => <Cemara key={x} x={x} y={y} s={s} w="#b6a6ea" />)}
      <path d="M0 130q100-22 200 0t200 0v40H0z" fill="#9c88dd" /><Cemara x={108} y={136} s={1.150} w="#7d68c9" /><Cemara x={212} y={138} s={0.850} w="#7d68c9" /><Cemara x={344} y={136} s={1.100} w="#7d68c9" />
      {[[40, 150, 1], [62, 156, 0.650], [268, 150, 1.100], [292, 156, 0.700]].map(([x, y, s]) => <g key={x} transform={di({ x, y, s })}><path d="M-5 0h10l2 12H-7z" fill="#fff3dc" /><path d="M-15 1C-15-18 15-18 15 1z" fill="#f58ab0" /><circle cx="-6" cy="-6" r="2.800" fill="#fff" /><circle cx="5" cy="-8" r="3.200" fill="#fff" /></g>)}
      {[[86, 92], [132, 74], [182, 118], [238, 86], [318, 122], [392, 82]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="7" fill="#fff3a8" opacity="0.500" /><circle cx={x} cy={y} r="3" fill="#ffe14d" /></g>)}
      <Rumput x={150} y={158} w="#6a55b8" s={1.200} /><Rumput x={380} y={158} w="#6a55b8" />
    </>
  ),
  bebek: (
    <>
      <path d="M0 88Q100 50 200 86T400 88v82H0z" fill="#cdeec2" /><Pohon x={52} y={100} s={0.850} /><Pohon x={318} y={98} s={0.700} daun="#a9d468" tua="#8abf4c" /><Pohon x={350} y={102} s={0.950} />
      <path d="M0 112q100-16 200 0t200 0v58H0z" fill="#8fd6ef" /><path d="M30 130h44M96 144h30M196 128h50M264 148h36M330 132h40" stroke="#d3f2fb" strokeWidth="4" strokeLinecap="round" />
      {[[120, 128, 0.900], [288, 134, 1.150], [44, 152, 1.100]].map(([x, y, s]) => <g key={x} transform={di({ x, y, s })}><path d="M0 0 26-5A28 10 0 1 1 21-8z" fill="#4fae72" transform="translate(0 5)" /><path d="M0 2q-16-4-15-15 8 1 12 7-3-10 3-18 6 8 3 18 4-6 12-7 1 11-15 15z" fill="#f7a8c0" /><path d="M0 2q-6-6 0-14 6 8 0 14z" fill="#fff" /></g>)}
      <g transform="translate(208 146)"><path d="M-24-4 0 0l24-4-8 14h-32z" fill="#fff" /><path d="M-10-2 0-24 10-2 0 0z" fill="#e4eef8" /></g>
      {[[158, 160], [172, 164], [374, 158], [388, 164]].map(([x, y], i) => <g key={x} transform={di({ x, y, s: 1 + (i % 2) * 0.150 })}><path d="M0 10V-40M4 10q2-22 12-32M-3 10q-2-16-10-26" stroke="#4fae72" strokeWidth="3" fill="none" strokeLinecap="round" /><rect x="-4.500" y="-48" width="9" height="22" rx="4.500" fill="#a56a32" /></g>)}
    </>
  ),
  panda: (
    <>
      <path d="M0 112Q100 84 200 110T400 112v58H0z" fill="#dcf2b8" />
      {[[16, 9, '#c6e6a0'], [58, 11, '#b2dc86'], [134, 9, '#c6e6a0'], [168, 12, '#b2dc86'], [246, 9, '#c6e6a0'], [292, 11, '#b2dc86'], [352, 12, '#c6e6a0']].map(([x, l, w]) => (
        <g key={x} fill={String(w)}><path d={`M${x}-60h${l}V150h-${l}z`} />{[-30, 6, 42, 78, 114].map((y) => <rect key={y} x={Number(x) - 2} y={y} width={Number(l) + 4} height="5" rx="2.500" />)}</g>
      ))}
      {[[34, 40], [96, 66], [190, 30], [226, 74], [318, 44], [376, 70]].map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0 0q-20-2-28 12 18 4 28-12zM0 0q18-4 28 8-18 6-28-8zM0 0q-2 16 8 24 6-14-8-24z" fill="#97c85a" />)}
      <path d="M0 136q100-18 200 0t200 0v34H0z" fill="#a6d374" /><Batu x={104} y={154} s={1.200} /><Batu x={132} y={158} s={0.700} /><Batu x={330} y={156} />
      {[[212, 12], [228, 14], [246, 12]].map(([x, l], i) => <g key={x}><path d={`M${x} 170V${96 + i * 14}h${l}v80z`} fill="#6fae3e" /><path d={`M${x - 2} 134h${l + 4}M${x - 2} 154h${l + 4}`} stroke="#548c2b" strokeWidth="3" strokeLinecap="round" /></g>)}
      <Rumput x={30} y={158} w="#5f9e35" s={1.200} /><Rumput x={180} y={160} w="#5f9e35" /><Rumput x={290} y={158} w="#5f9e35" s={1.200} /><Bunga x={66} y={152} w="#fff" /><Bunga x={374} y={152} w="#f7a8c0" />
    </>
  ),
  unta: (
    <>
      <circle cx="96" cy="62" r="32" fill="#ffb85c" opacity="0.750" />
      <path d="M0 98Q60 56 130 92T270 84t130 14v72H0z" fill="#fbd9a0" /><path d="M0 128Q90 78 190 124t210 4v42H0z" fill="#f3bd76" />
      <g transform="translate(276 126)"><path d="M-46 0-6-52 40 0z" fill="#fff3dc" /><path d="M-46 0-6-52-22 0zM-6-52 14 0h26z" fill="#e2574c" /><path d="M-22 0-6-36 6 0z" fill="#7d3a1c" /><path d="M-6-52v-12l12 5-12 5" stroke="#8a5f35" strokeWidth="2.500" fill="#ffc93c" /></g>
      <path d="M0 150q110-28 220-4t180 4v20H0z" fill="#e6a355" />
      <ellipse cx="78" cy="152" rx="46" ry="9" fill="#8fd6ef" /><path d="M54 152h22M88 155h18" stroke="#d3f2fb" strokeWidth="3" strokeLinecap="round" /><Palem x={36} y={150} s={1.050} /><Palem x={112} y={148} s={0.800} />
      <Batu x={196} y={156} s={0.800} /><Palem x={364} y={152} s={0.950} /><Rumput x={332} y={160} w="#7fae5a" /><Rumput x={156} y={160} w="#7fae5a" s={0.900} /><path d="M206 160q14-8 28 0M296 152q14-8 28 0" stroke="#c98238" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  gajah: (
    <>
      <path d="M0 84Q100 30 200 80T400 84v86H0z" fill="#cdeed0" /><path d="M236 128V56q24-22 56 0v72z" fill="#a9bccb" /><path d="M250 132V54q14-10 28 0v78z" fill="#dff5fc" /><path d="M257 62v60M264 58v70M271 64v56" stroke="#a6def0" strokeWidth="3" strokeLinecap="round" />
      <Pohon x={48} y={112} s={1.250} daun="#7fd0a0" tua="#5bb884" /><Pohon x={186} y={104} s={0.850} daun="#a9d468" tua="#8abf4c" /><Pohon x={352} y={112} s={1.300} daun="#7fd0a0" tua="#5bb884" />
      <ellipse cx="264" cy="134" rx="58" ry="12" fill="#8fd6ef" /><path d="M232 134h22M270 138h26" stroke="#d3f2fb" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M0 142q100-18 200 0t200 0v28H0z" fill="#66bf95" />
      {[[16, 166, 1.200], [128, 168, 1], [218, 168, 1.100], [330, 168, 1.200]].map(([x, y, s]) => <g key={x} transform={di({ x, y, s })}><path d="M0 0Q-30-6-30-34-6-30 0 0zM0 0q30-6 30-34Q6-30 0 0z" fill="#2f9e78" /><path d="M0 0Q-14-24 0-46 14-24 0 0z" fill="#45b78e" /><path d="M0-4v-34" stroke="#2f9e78" strokeWidth="2" /></g>)}
      <Bunga x={76} y={152} w="#f26d8d" s={1.300} /><Bunga x={164} y={154} w="#ffc93c" s={1.200} /><Bunga x={290} y={154} w="#f26d8d" s={1.100} /><Bunga x={384} y={154} w="#fff" s={1.200} />
    </>
  ),
  singa: (
    <>
      <path d="M0 92Q100 52 200 90T400 92v78H0z" fill="#fdeeb0" /><path d="M0 118q100-26 200 0t200 0v52H0z" fill="#f1da78" />
      {[14, 44, 76, 104, 134, 164, 350, 380].map((x, i) => <BungaMatahari key={x} x={x} y={126 + (i % 2) * 4} s={0.550} />)}
      <g transform="translate(268 134)"><path d="M-34 0v-34M34 0v-34M-14 0v-14M14 0v-14" stroke="#8a5f35" strokeWidth="5" strokeLinecap="round" /><path d="M-40-18h80v7h-80z" fill="#b98046" /><path d="M-28-18v-20h56v20z" fill="#fff3dc" /><path d="M-48-36Q-20-46-8-70h16q12 24 40 34z" fill="#cf9440" /><path d="M-26-42l8-12M-6-40l2-18M14-40l-3-18M30-42l-10-12" stroke="#a87128" strokeWidth="3" strokeLinecap="round" /></g>
      <path d="M0 146q100-16 200 0t200 0v24H0z" fill="#9dbb52" />
      {[[26, 158, 1], [66, 162, 0.850], [112, 158, 1.100], [156, 162, 0.900], [202, 159, 1], [330, 160, 1.100], [372, 163, 0.900]].map(([x, y, s]) => <BungaMatahari key={x} x={x} y={y} s={s} />)}
      <Rumput x={240} y={162} w="#6f9132" /><Rumput x={292} y={163} w="#6f9132" s={1.200} />
    </>
  ),
  pinguin: (
    <>
      <path d="M0 104h36l10-26h30l8 26h92l14-34h40l12 34h70l8-20h34l6 20h40v66H0z" fill="#dcedf9" /><path d="M46 78h30l-8 12H54zM190 70h40l-10 14h-24zM312 84h34l-8 10h-20z" fill="#fff" />
      <path d="M0 104h400v66H0z" fill="#9fd3ec" /><path d="M14 116h34M92 112h26M250 114h40M338 120h30" stroke="#d3f0fa" strokeWidth="4" strokeLinecap="round" />
      <path d="M0 132q50-14 100-8t100 2 100-4 100 10v38H0z" fill="#f7fcff" /><path d="M0 132q50-14 100-8t100 2 100-4 100 10" stroke="#cfe4f2" strokeWidth="4" fill="none" />
      <Cemara x={34} y={142} s={0.800} w="#a9c9de" /><Cemara x={60} y={146} s={0.600} w="#bcd6e7" /><Cemara x={366} y={144} s={0.850} w="#a9c9de" />
      <g transform="translate(206 150)"><path d="M-40 0a40 38 0 0 1 80 0z" fill="#e4f1fa" /><path d="M-38-13h76M-30-26h60M-14-38v12M12-38v12M-24-26v13M22-26v13" stroke="#b4d0e4" strokeWidth="2.500" fill="none" /><path d="M-16 0v-10a16 16 0 0 1 32 0V0z" fill="#fff" stroke="#b4d0e4" strokeWidth="2.500" /><path d="M-9 0v-8a9 9 0 0 1 18 0v8z" fill="#5b7d9b" /></g>
      {[[118, 152, 1], [138, 156, 0.750], [290, 154, 0.900]].map(([x, y, s]) => <g key={x} transform={di({ x, y, s })}><ellipse cy="-13" rx="10" ry="14" fill="#3a4f74" /><ellipse cy="-10" rx="7" ry="10.500" fill="#fff" /><path d="M-3-17h6l-3 4z" fill="#f7a21b" /><circle cx="-3.500" cy="-20" r="1.300" fill="#1b2a63" /><circle cx="3.500" cy="-20" r="1.300" fill="#1b2a63" /><path d="M-7 1h6M1 1h6" stroke="#f7a21b" strokeWidth="3" strokeLinecap="round" /></g>)}
      <ellipse cx="326" cy="158" rx="18" ry="5" fill="#8fc8e4" /><path d="M320 154q8-14 18-4l5-4v9l-5-3q-8 6-18 2z" fill="#f58a6b" />
    </>
  ),
  koala: (
    <>
      <path d="M0 90Q100 48 200 88T400 90v80H0z" fill="#ead3f3" /><path d="M0 116q100-30 200 0t200 0v54H0z" fill="#d5b3e8" />
      <path d="M0 126q100-28 200 0t200 0M0 136q100-26 200 0t200 0" stroke="#bb8fd8" strokeWidth="4" strokeDasharray="2 8" strokeLinecap="round" fill="none" />
      {[[70, 140, 1.100], [316, 138, 1.250], [196, 122, 0.650]].map(([x, y, s]) => <g key={x} transform={di({ x, y, s })}><path d="M-5 0q3-30-3-52l6-2q3 12 3 22 3-12 10-20l4 4Q6-34 6 0z" fill="#e9dccb" /><path d="M-1-10h5M-2-24h5" stroke="#c4b29b" strokeWidth="2.500" strokeLinecap="round" /><circle cx="-14" cy="-60" r="15" fill="#7fae95" /><circle cx="16" cy="-62" r="16" fill="#7fae95" /><circle cy="-74" r="19" fill="#9cc6ac" /><path d="M-18-52q-4 8-2 14M22-50q5 7 3 14M4-52q-2 8 1 13" stroke="#7fae95" strokeWidth="4" strokeLinecap="round" fill="none" /></g>)}
      <path d="M0 148q100-16 200 0t200 0v22H0z" fill="#a7c98c" />
      {[[14, 158], [34, 161], [110, 156], [130, 160], [150, 157], [226, 159], [246, 156], [266, 160], [364, 158], [386, 161]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M0 6v-14M-5 6l-3-11M5 6l3-11" stroke="#5f9466" strokeWidth="2.500" strokeLinecap="round" /><path d="M0-9v-12M-8-6l-2-9M8-6l2-9" stroke="#8d5fc0" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 5.500" /></g>)}
      <Batu x={180} y={160} s={0.800} />
    </>
  ),
  rusa: (
    <>
      <path d="M0 104Q100 80 200 102T400 104v66H0z" fill="#fbe0ae" />
      <Pohon x={18} y={116} s={0.900} daun="#f8cd7c" tua="#f0b95e" /><Pohon x={102} y={112} s={0.750} daun="#f5b98a" tua="#eba370" /><Pohon x={168} y={114} s={0.950} daun="#f8cd7c" tua="#f0b95e" /><Pohon x={246} y={112} s={0.700} daun="#f5b98a" tua="#eba370" /><Pohon x={382} y={114} s={0.800} daun="#f5b98a" tua="#eba370" />
      <path d="M0 130q100-18 200 0t200 0v40H0z" fill="#e8bf78" />
      <Pohon x={58} y={142} s={1.300} daun="#ee8b4a" tua="#d9722f" /><Pohon x={312} y={140} s={1.350} daun="#f2b134" tua="#dc9a1c" /><Pohon x={354} y={144} s={0.950} daun="#d95f43" tua="#bf4a31" />
      <path d="M0 152q100-14 200 0t200 0v18H0z" fill="#cf9a55" />
      <g transform="translate(184 154)"><path d="M-34-16H30a8 8 0 0 1 0 16h-64z" fill="#9b6a3c" /><ellipse cx="-34" cy="-8" rx="6" ry="8" fill="#e3bd8c" /><ellipse cx="-34" cy="-8" rx="3" ry="4.200" fill="none" stroke="#b98a5c" strokeWidth="1.800" /><path d="M-16-11h22M-8-5h26" stroke="#7d5229" strokeWidth="2.200" strokeLinecap="round" /><path d="M8-16q-1-7 5-9 5 3 4 9z" fill="#6cae4a" /></g>
      {[[116, 158, 0.900], [134, 162, 0.600], [252, 159, 1]].map(([x, y, s]) => <g key={x} transform={di({ x, y, s })}><path d="M-5 0h10l2 12H-7z" fill="#fff3dc" /><path d="M-15 1C-15-18 15-18 15 1z" fill="#d9503f" /><circle cx="-6" cy="-6" r="2.800" fill="#fff" /><circle cx="5" cy="-8" r="3.200" fill="#fff" /></g>)}
      <Rumput x={24} y={162} w="#a8752f" /><Rumput x={90} y={163} w="#a8752f" s={0.900} /><Rumput x={284} y={163} w="#a8752f" s={1.100} /><Rumput x={388} y={162} w="#a8752f" />
    </>
  ),
}

/** Yang melayang di langit tiap dunia. Semuanya berhenti selama ayat dibacakan. */
const kupu = (warna: string, kelas: string) => <Sentuh className={`terbang ${kelas}`}><Kupu warna={warna} /></Sentuh>
const surya = <Sentuh className="l-surya"><Matahari /></Sentuh>
const lebah = <Sentuh className="terbang l-b"><Lebah /></Sentuh>
const MELAYANG: Record<NamaHewan, ReactNode> = {
  kucing: <>{kupu('#9c88dd', 'l-a')}{kupu('#f5a05c', 'l-b')}</>,
  kelinci: <>{surya}{lebah}</>,
  ayam: <>{kupu('#ef7a5e', 'l-a')}</>,
  domba: <>{surya}{kupu('#f26d8d', 'l-b')}</>,
  kurakura: <>{surya}</>,
  jerapah: <>{kupu('#ef7a5e', 'l-a')}{lebah}</>,
  hantu: <Sentuh className="l-surya"><Bulan /></Sentuh>,
  bebek: <>{kupu('#5f8fe0', 'l-a')}{kupu('#f26d8d', 'l-b')}</>,
  panda: <>{kupu('#f5a05c', 'l-a')}{kupu('#f7a8c0', 'l-b')}</>,
  unta: <>{kupu('#9c88dd', 'l-b')}</>,
  gajah: <>{kupu('#f5a05c', 'l-a')}{kupu('#f26d8d', 'l-b')}</>,
  singa: <>{surya}{lebah}</>,
  pinguin: <>{surya}</>,
  koala: <>{kupu('#f5a05c', 'l-a')}{kupu('#9c88dd', 'l-b')}</>,
  rusa: <>{surya}</>,
}

export const Dunia = ({ siapa }: { siapa: NamaHewan }) => (
  <div className="dunia" aria-hidden="true">
    <Awan className="hias l-awan-1" berwajah /><Awan className="hias l-awan-2" />
    <svg className="bentang" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet">
      <g id="petak">{PEMANDANGAN[siapa]}</g>
      <use href="#petak" x="-400" /><use href="#petak" x="400" />
    </svg>
    {MELAYANG[siapa]}
  </div>
)

const MOTIF: Record<NamaHewan, ReactNode> = {
  kucing: <><ellipse cy="5" rx="8" ry="6.500" /><circle cx="-9" cy="-4" r="3.400" /><circle cx="-3" cy="-8" r="3.400" /><circle cx="4" cy="-8" r="3.400" /><circle cx="10" cy="-4" r="3.400" /></>,
  kelinci: <path d="M-5-4q5-6 10 0L0 16zM0-7q-7-4-7-10 5 1 7 7 1-6 6-8 1 7-6 11z" />,
  ayam: <path d="M0-13c7 0 11 11 11 17a11 11 0 0 1-22 0c0-6 4-17 11-17z" />,
  domba: <path d="M-10 8a7 7 0 0 1-1-13 9 9 0 0 1 17-3 7 7 0 0 1 4 16z" />,
  kurakura: <path d="M-14 0Q-4-11 7 0l8-7v14L7 0Q-4 11-14 0z" />,
  jerapah: <path d="M-4-13 8-10 12 1 3 12-9 8-12-4z" />,
  hantu: <path d="m0-13 3.600 8.500 9.400.8-7.100 6 2.200 9L0 6.500l-8.100 4.800 2.200-9-7.100-6 9.400-.8z" />,
  bebek: <path d="M0-14Q11 0 8 6A9 9 0 0 1-8 6Q-11 0 0-14z" />,
  panda: <path d="M0 0q-15-2-16 12Q-3 12 0 0zM0 0Q15-4 13-14 0-13 0 0z" />,
  unta: <path d="M4-13A13 13 0 1 0 13 6 11 11 0 0 1 4-13z" />,
  gajah: <path d="M-12 10Q-14-10 12-12 12 12-12 10z" />,
  singa: <path d="M0-14 4-6 12-9 9-1 15 5 6 6 4 15-2 8-10 11-8 3-15-2-7-4-8-12-1-8z" />,
  pinguin: <path d="M-1.800-13h3.600v26h-3.600zM10.360-8.060 12.160-4.940-10.360 8.060-12.160 4.940zM12.160 4.940 10.360 8.060-12.160-4.940-10.360-8.060z" />,
  koala: <path d="M-2 13Q-17 3-10-13 1-4-2 13zM2 13Q17 3 10-13-1-4 2 13z" />,
  rusa: <path d="M-10-2q0-8 8-9v-4h4v4q8 1 8 9zM-8 1H8q0 10-8 14-8-4-8-14z" />,
}

/** Motif pudar di panel bawah, supaya panelnya tidak polos. */
export const Motif = ({ siapa }: { siapa: NamaHewan }) => (
  <svg className="motif" aria-hidden="true">
    <defs><pattern id="motif" width="104" height="104" patternUnits="userSpaceOnUse" fill="#fff" fillOpacity={TERANG_MOTIF}><g transform="translate(26 26) rotate(-14)">{MOTIF[siapa]}</g><g transform="translate(78 78) rotate(16) scale(.8)">{MOTIF[siapa]}</g></pattern></defs>
    <rect width="100%" height="100%" fill="url(#motif)" />
  </svg>
)

/** Desa pucat di belakang sarang-sarang di beranda. Diam di tempat saat daftarnya digulir. */
export const Desa = () => (
  <svg className="desa" viewBox="0 0 400 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g id="petak-desa">
      <path d="M0 70Q100 10 200 66T400 70v100H0z" fill="#d3f0d6" /><path d="M0 108Q100 58 200 104t200 4v62H0z" fill="#bce8c0" />
      <Pohon x={34} y={74} s={0.700} daun="#a9dfb4" tua="#97d5a5" /><Pohon x={172} y={66} s={0.600} daun="#a9dfb4" tua="#97d5a5" /><Pohon x={356} y={76} s={0.750} daun="#a9dfb4" tua="#97d5a5" />
      {[[84, 92, '#f9bfae'], [122, 88, '#c9bdf0'], [300, 88, '#fbd38f'], [268, 96, '#a9d9ee']].map(([x, y, w]) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-14 0v-20h28V0z" fill="#fff" /><path d="M-19-18 0-36l19 18z" fill={String(w)} /><path d="M-4 0v-11h8V0z" fill={String(w)} /></g>)}
      <path d="M0 144q100-22 200 0t200 0v26H0z" fill="#a4ddb0" />
    </g>
    <use href="#petak-desa" x="-400" /><use href="#petak-desa" x="400" />
  </svg>
)

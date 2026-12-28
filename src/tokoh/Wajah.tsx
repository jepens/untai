/** Raut yang dipakai semua tokoh. simak: diam mendengarkan ayat, tanpa gerakan apa pun. */
export type Raut = 'biasa' | 'senang' | 'tidur' | 'simak' | 'bingung'
export const TINTA = '#1b2a63'

type PropsMata = { raut: Raut; y: number; jarak: number; r?: number; /** Untuk mata di atas bercak gelap, seperti panda. */ terang?: boolean }

export function Mata({ raut, y, jarak, r = 5.5, terang = false }: PropsMata) {
  const letak = [50 - jarak, 50 + jarak]
  const lengkung = raut === 'senang' ? -1.7 : 1.4
  if (raut !== 'biasa' && raut !== 'bingung')
    return (
      <path
        className="garis-wajah"
        stroke={terang ? '#fff' : TINTA}
        d={letak.map((x) => `M${x - r} ${y - lengkung}q${r} ${r * lengkung} ${2 * r} 0`).join('')}
      />
    )
  // Bingung: matanya melirik ke atas, alisnya naik sebelah.
  const [gx, gy] = raut === 'bingung' ? [r * 0.3, -r * 0.45] : [-r * 0.3, -r * 0.36]
  return (
    <>
      <g className="kedip">
        {letak.map((x) => (
          <g key={x}>
            <circle cx={x} cy={y} r={r} fill={terang ? '#fff' : TINTA} />
            {terang ? <circle cx={x + gx * 0.5} cy={y + gy * 0.5} r={r * 0.6} fill={TINTA} /> : <circle cx={x + gx} cy={y + gy} r={r * 0.38} fill="#fff" />}
          </g>
        ))}
      </g>
      {raut === 'bingung' && !terang && (
        <path className="garis-wajah" stroke={TINTA} d={`M${letak[0] - r} ${y - r * 2}q${r} -3 ${2 * r} -1M${letak[1] - r} ${y - r * 2.4}q${r} -4 ${2 * r} 0`} />
      )}
    </>
  )
}

export const Pipi = ({ y, jarak }: { y: number; jarak: number }) => (
  <g fill="#f26d8d" opacity="0.5">
    <ellipse cx={50 - jarak} cy={y} rx="5.5" ry="3.6" />
    <ellipse cx={50 + jarak} cy={y} rx="5.5" ry="3.6" />
  </g>
)

export function Mulut({ raut, y, l = 6 }: { raut: Raut; y: number; l?: number }) {
  if (raut === 'senang')
    return (
      <>
        <path d={`M${50 - l * 1.3} ${y}h${l * 2.6}q0 ${l * 1.9} ${-l * 1.3} ${l * 1.9}t${-l * 1.3} ${-l * 1.9}z`} fill="#7c1d3a" />
        <ellipse cx="50" cy={y + l * 1.35} rx={l * 0.7} ry={l * 0.42} fill="#f58aa4" />
      </>
    )
  if (raut === 'tidur') return <ellipse cx="50" cy={y + 2} rx={l * 0.38} ry={l * 0.48} fill="#7c1d3a" />
  const garis = raut === 'bingung' ? `M${50 - l} ${y + 2}q${l * 0.5} -5 ${l} 0t${l} 0` : `M${50 - l} ${y}q${l} ${l} ${2 * l} 0`
  return <path className="garis-wajah" stroke={TINTA} d={garis} />
}

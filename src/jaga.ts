let diminta = false

/**
 * Meminta browser tidak membuang kemajuan anak saat ruang HP menipis, cukup sekali tiap aplikasi dibuka.
 * Browser boleh menolak, dan data tetap hilang kalau dihapus sendiri, jadi cadangan tetap perlu.
 */
export function jagaData() {
  if (diminta) return
  diminta = true
  navigator.storage?.persist?.().catch(() => {})
}

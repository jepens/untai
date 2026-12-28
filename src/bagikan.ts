/** Menu berbagi HP (WhatsApp dan lainnya). Di sebagian browser tidak ada, jadi selalu sediakan juga tombol Salin. */
export const bisaBagikan = typeof navigator.share === 'function'

/** false kalau menunya ditutup tanpa memilih. */
export async function bagikan(teks: string): Promise<boolean> {
  try {
    await navigator.share({ text: teks })
    return true
  } catch {
    return false
  }
}

export async function salin(teks: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(teks)
    return true
  } catch {
    // Alamat http di Wi-Fi rumah tidak punya papan klip modern, jadi dipakai cara lama.
    const kotak = document.createElement('textarea')
    kotak.value = teks
    kotak.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(kotak)
    kotak.select()
    const jadi = document.execCommand('copy')
    kotak.remove()
    return jadi
  }
}

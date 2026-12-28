/** Dari magrib sampai subuh, kira-kira. Dipakai beranda dan taman. */
export function malam() {
  const jam = new Date().getHours()
  return jam >= 18 || jam < 5
}

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { DONASI } from './donasi'
import { Donasi } from './komponen/Donasi'

const gambar = (tautan: string) => renderToStaticMarkup(createElement(Donasi, { lewat: 'Saweria', tautan }))

describe('donasi', () => {
  it('tautannya kosong, atau alamat https yang lengkap', () => {
    if (DONASI.tautan) expect(new URL(DONASI.tautan)).toMatchObject({ protocol: 'https:', pathname: expect.stringMatching(/^\/.+/) })
    expect(DONASI.tautan).toBe(DONASI.tautan.trim())
  })
  it('sudah diisi: dibuka di tab baru, tanpa memberi tahu asalnya, dan tanpa tulisan contoh', () => {
    const isi = gambar('https://contoh.invalid/akun')
    expect(isi).toContain('href="https://contoh.invalid/akun" target="_blank" rel="noopener noreferrer">Donasi lewat Saweria</a>')
    expect(isi).not.toContain('Contoh tampilan')
  })
  it('masih kosong: tombolnya mati', () => {
    expect(gambar('')).toContain('disabled=""')
    expect(gambar('')).not.toContain('<a')
  })
})

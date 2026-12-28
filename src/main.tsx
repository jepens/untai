import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import '@fontsource/scheherazade-new/arabic-500.css'
import './gaya.css'
import App from './App.tsx'
import { sudahPanduan } from './game/simpanan'
import { tandaiPembuka } from './layar'
import './pasang'

// Menyimpan aplikasi di browser, supaya bisa dibuka tanpa internet.
registerSW()
tandaiPembuka(!sudahPanduan())

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

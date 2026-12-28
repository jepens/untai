// Membuat untai-easypanel.zip untuk diunggah ke Easypanel (Source > Upload).
import { execFileSync } from 'node:child_process'
import { rmSync, statSync } from 'node:fs'

const ZIP = 'untai-easypanel.zip'
const ISI = ['Dockerfile', '.dockerignore', 'nginx.conf', 'package.json', 'package-lock.json', 'index.html', 'vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', 'public', 'src']
// Di Windows dipakai tar bawaan sistem, karena tar milik Git tidak bisa membuat ZIP.
const [alat, awal] = process.platform === 'win32' ? [`${process.env.SystemRoot}\\System32\\tar.exe`, ['-a', '-cf', ZIP]] : ['zip', ['-qr', ZIP]]

rmSync(ZIP, { force: true })
execFileSync(alat, [...awal, ...ISI], { stdio: 'inherit' })
console.log(`${ZIP} siap diunggah (${Math.round(statSync(ZIP).size / 1024)} KB).`)

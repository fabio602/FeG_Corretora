/**
 * empacotar.mjs: gera o pacote que a Hostinger publica, num comando só.
 *
 *   npm run empacotar
 *
 * 1. compila src/ (vite build)
 * 2. troca o bundle de legacy/assets/ pelo novo e atualiza os nomes nos HTMLs
 * 3. refaz os snapshots (prerender) e o build final, para conferir
 *
 * Não faz commit nem push.
 */
import { execSync } from 'child_process'
import { readdirSync, readFileSync, writeFileSync, copyFileSync, unlinkSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const NOVO = join(ROOT, 'dist', 'assets')
const ATUAL = join(ROOT, 'legacy', 'assets')
const rodar = cmd => execSync(cmd, { cwd: ROOT, stdio: 'inherit' })
const unico = (dir, ext) => {
  const achados = readdirSync(dir).filter(f => f.startsWith('index-') && f.endsWith(ext))
  if (achados.length !== 1) throw new Error(`Esperava 1 arquivo index-*${ext} em ${dir}, achei ${achados.length}`)
  return achados[0]
}

rodar('npx vite build')
for (const ext of ['.js', '.css']) {
  const velho = unico(ATUAL, ext), novo = unico(NOVO, ext)
  copyFileSync(join(NOVO, novo), join(ATUAL, novo))
  if (velho === novo) continue
  for (const arq of ['scripts/build-legacy.mjs', 'legacy/index.html']) {
    const p = join(ROOT, arq)
    const texto = readFileSync(p, 'utf-8')
    if (!texto.includes(velho)) throw new Error(`${arq} não cita ${velho}`)
    writeFileSync(p, texto.replaceAll(velho, novo))
  }
  unlinkSync(join(ATUAL, velho))
}
rodar('node scripts/prerender.mjs')
rodar('node scripts/build-legacy.mjs')
console.log('\nPACOTE PRONTO')

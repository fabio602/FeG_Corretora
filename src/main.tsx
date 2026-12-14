import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Evita <title>, description, canonical e og duplicados no <head>.
// O HTML estático (pré-renderizado) já traz essas tags para quem não roda
// JavaScript. Quando o React monta, o Helmet insere as mesmas tags de novo e o
// Bing passa a acusar "mais de um title/description". Aqui as estáticas são
// marcadas antes do React montar e só saem quando já existe a versão do React
// (nunca removemos tag criada pelo React). Página sem Helmet fica como está.
const SELETORES_HEAD = [
  'title',
  'meta[name="description"]',
  'link[rel="canonical"]',
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[property="og:url"]',
]

SELETORES_HEAD.forEach(sel =>
  document.head.querySelectorAll(sel).forEach(el => el.setAttribute('data-estatico', ''))
)

function removerDuplicadosDoHead() {
  for (const sel of SELETORES_HEAD) {
    const tags = document.head.querySelectorAll(sel)
    if (tags.length < 2) continue
    const doReact = [...tags].some(el => !el.hasAttribute('data-estatico'))
    if (!doReact) continue
    tags.forEach(el => { if (el.hasAttribute('data-estatico')) el.remove() })
  }
}

new MutationObserver(removerDuplicadosDoHead).observe(document.head, { childList: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>
)

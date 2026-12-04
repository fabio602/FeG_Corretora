import { useEffect, useRef } from 'react'
import Cta from './Cta'

/* "Como funciona": três passos sobre fundo azul com linhas em movimento.
   Os passos acendem um a um conforme a rolagem; com o mouse, o passo apontado
   fica em destaque e a linha corre até ele. Sem JS, tudo aparece aceso. */

type Passo = { n: string; title: string; desc: string }

function Ondas() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext('2d')
    if (!cv || !ctx) return
    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 1, h = 1, raf = 0, visivel = false
    const medir = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.5)
      w = cv.width = Math.max(1, Math.round(r.width * d)); h = cv.height = Math.max(1, Math.round(r.height * d))
    }
    const desenhar = (ms: number) => {
      const t = ms / 1000
      ctx.clearRect(0, 0, w, h); ctx.strokeStyle = 'rgba(234,200,172,.22)'; ctx.lineWidth = 1
      for (let i = 0; i < 18; i++) {
        ctx.beginPath()
        for (let x = 0; x <= w; x += 14) {
          const y = h * (0.08 + 0.052 * i) + Math.sin(x * 0.0034 + t * 0.28 + i * 0.33) * h * 0.09 + Math.sin(x * 0.009 - t * 0.19 + i) * h * 0.03
          if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y)
        }
        ctx.stroke()
      }
      if (visivel && !reduz) raf = requestAnimationFrame(desenhar)
    }
    const iniciar = () => { cancelAnimationFrame(raf); medir(); if (reduz) desenhar(0); else raf = requestAnimationFrame(desenhar) }
    const io = new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) iniciar(); else cancelAnimationFrame(raf) })
    io.observe(cv)
    const aoRedimensionar = () => { if (visivel) iniciar() }
    window.addEventListener('resize', aoRedimensionar)
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', aoRedimensionar) }
  }, [])
  return <canvas ref={ref} className="fg-ar" aria-hidden="true" />
}

export default function Passos({ passos, waUrl }: { passos: Passo[]; waUrl: string }) {
  const secRef = useRef<HTMLElement>(null)
  const linhaRef = useRef<HTMLElement>(null)
  const listaRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const sec = secRef.current, linha = linhaRef.current, lista = listaRef.current
    if (!sec || !linha || !lista) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const itens = Array.from(lista.children) as HTMLElement[]
    const limites = itens.map((_, i) => (i + 0.75) / (itens.length + 0.6))
    let p = 1, apontado = -1
    lista.classList.add('is-js')
    const pintar = () => { linha.style.transform = `scaleX(${(apontado >= 0 ? (apontado + 1) / itens.length : p).toFixed(3)})` }
    const aoRolar = () => {
      const vh = window.innerHeight
      // Celular: os passos ficam empilhados, então cada um acende quando ele mesmo entra na tela.
      const empilhado = itens.length > 1 && itens[1].offsetTop > itens[0].offsetTop
      if (empilhado) {
        let acesos = 0
        itens.forEach(el => { const on = el.getBoundingClientRect().top < vh * 0.8; el.classList.toggle('is-on', on); if (on) acesos++ })
        p = acesos / itens.length
      } else {
        const r = sec.getBoundingClientRect()
        p = Math.max(0, Math.min(1, (vh * 0.8 - r.top) / (r.height * 0.75)))
        itens.forEach((el, i) => el.classList.toggle('is-on', p > limites[i]))
      }
      pintar()
    }
    const entradas = itens.map((el, i) => {
      const entra = () => { apontado = i; pintar() }, sai = () => { apontado = -1; pintar() }
      el.addEventListener('mouseenter', entra); el.addEventListener('mouseleave', sai)
      return () => { el.removeEventListener('mouseenter', entra); el.removeEventListener('mouseleave', sai) }
    })
    aoRolar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    window.addEventListener('resize', aoRolar)
    return () => {
      window.removeEventListener('scroll', aoRolar); window.removeEventListener('resize', aoRolar)
      entradas.forEach(f => f()); lista.classList.remove('is-js')
    }
  }, [])

  return (
    <section id="como-funciona" ref={secRef} className="fg-passos-sec">
      <Ondas />
      <div className="container">
        <div className="fg-passos-cab">
          <div>
            <span className="fg-passos-sobre">Processo</span>
            <h2>Como funciona</h2>
          </div>
          <p>Da solicitação à apólice em mãos, tudo digital</p>
        </div>
        <div className="fg-passos-linha"><i ref={linhaRef} /></div>
        <ol ref={listaRef} className="fg-passos">
          {passos.map(s => (
            <li key={s.n}>
              <span className="fg-passos-n" aria-hidden="true">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12">
          <Cta href={waUrl} target="_blank" rel="noopener noreferrer" variante="claro">Solicitar análise gratuita</Cta>
        </div>
      </div>
    </section>
  )
}

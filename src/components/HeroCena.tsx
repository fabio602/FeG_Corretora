import { useEffect, useRef, type ReactNode } from 'react'

/* Topo da home: foto de obra em movimento.
   O CSS (.fg-cena em index.css) entrega a cena parada e legível, com ou sem JS.
   Aqui entra só o movimento: névoa, poeira e luz no canvas, deslocamento da foto
   com o mouse e a cena escurecendo conforme a rolagem. */

export default function HeroCena({ children }: { children: ReactNode }) {
  const secRef = useRef<HTMLElement>(null)
  const fotoRef = useRef<HTMLImageElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const sec = secRef.current, foto = fotoRef.current, cv = cvRef.current
    const ctx = cv?.getContext('2d')
    if (!sec || !foto || !cv || !ctx) return

    const reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const poeira = Array.from({ length: mouseFino ? 46 : 20 }, () => ({
      x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.5,
      s: 0.3 + Math.random() * 0.8, a: 0.15 + Math.random() * 0.4,
    }))
    const t0 = Math.random() * 60
    let w = 1, h = 1, raf = 0, visivel = false, mx = 0

    const medir = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 1.5)
      w = cv.width = Math.max(1, Math.round(r.width * d))
      h = cv.height = Math.max(1, Math.round(r.height * d))
    }

    const desenhar = (ms: number) => {
      const t = ms / 1000 + t0
      const k = Math.max(0, Math.min(0.9, (window.scrollY / (sec.offsetHeight || 1)) * 1.2))
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      if (k) { ctx.fillStyle = `rgba(12,20,30,${(k * 0.75).toFixed(3)})`; ctx.fillRect(0, 0, w, h) }
      ctx.globalCompositeOperation = 'screen'
      const sx = w * (0.72 + 0.035 * Math.sin(t * 0.09)) - mx * w * 0.02
      const sy = h * (0.84 + 0.03 * Math.cos(t * 0.07)), R = Math.max(w, h) * 0.75
      const sol = ctx.createRadialGradient(sx, sy, 0, sx, sy, R)
      sol.addColorStop(0, `rgba(255,208,146,${0.5 * (1 - k)})`)
      sol.addColorStop(0.35, `rgba(238,150,112,${0.2 * (1 - k)})`)
      sol.addColorStop(1, 'rgba(238,150,112,0)')
      ctx.fillStyle = sol; ctx.fillRect(0, 0, w, h)
      for (let i = 0; i < 5; i++) {
        const x = (((i * 0.29 + t * 0.011 * (1 + i * 0.35)) % 1.5) - 0.25) * w
        const y = h * (0.3 + 0.12 * i) + Math.sin(t * 0.13 + i * 2) * h * 0.035, rx = w * 0.42
        ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.26)
        const nev = ctx.createRadialGradient(0, 0, 0, 0, 0, rx)
        nev.addColorStop(0, `rgba(255,176,150,${0.13 * (1 - k * 0.6)})`)
        nev.addColorStop(1, 'rgba(255,176,150,0)')
        ctx.fillStyle = nev; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore()
      }
      for (const p of poeira) {
        p.y -= p.s * 0.0005; if (p.y < 0) p.y = 1
        const px = (p.x + Math.sin(t * 0.2 * p.s + p.y * 8) * 0.012 - mx * 0.01 * p.r) * w
        ctx.fillStyle = `rgba(255,232,204,${p.a * (0.55 + 0.45 * Math.sin(t * p.s + p.x * 40))})`
        ctx.beginPath(); ctx.arc(px, p.y * h, p.r * (w > 900 ? 1.3 : 1), 0, 6.3); ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
      if (visivel && !reduz) raf = requestAnimationFrame(desenhar)
    }

    const iniciar = () => { cancelAnimationFrame(raf); medir(); if (reduz) desenhar(0); else raf = requestAnimationFrame(desenhar) }
    const deslocar = () => {
      if (reduz) return
      foto.style.translate = `${(-mx * 26).toFixed(1)}px ${(Math.min(window.scrollY, 700) * 0.1).toFixed(1)}px`
    }
    const aoMover = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; deslocar() }
    const aoRedimensionar = () => { if (visivel) iniciar() }

    const io = new IntersectionObserver(es => {
      visivel = es[0].isIntersecting
      if (visivel) iniciar(); else cancelAnimationFrame(raf)
    })
    io.observe(cv)
    window.addEventListener('resize', aoRedimensionar)
    window.addEventListener('scroll', deslocar, { passive: true })
    if (mouseFino && !reduz) sec.addEventListener('pointermove', aoMover)

    return () => {
      cancelAnimationFrame(raf); io.disconnect()
      window.removeEventListener('resize', aoRedimensionar)
      window.removeEventListener('scroll', deslocar)
      sec.removeEventListener('pointermove', aoMover)
    }
  }, [])

  return (
    <section ref={secRef} className="fg-cena">
      <img ref={fotoRef} className="fg-cena-foto" src="/hero/hero-cranes.webp" width="1024" height="768"
        fetchPriority="high" alt="" aria-hidden="true" />
      <canvas ref={cvRef} className="fg-cena-ar" aria-hidden="true" />
      {children}
    </section>
  )
}

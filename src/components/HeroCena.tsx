import { useEffect, useRef, type ReactNode } from 'react'

/* Topo da home: foto do executivo com a caneta, em zoom lento.
   O CSS (.fg-cena em index.css) entrega a cena parada e legível, com ou sem JS.
   Aqui fica o deslocamento da foto com o mouse e com a rolagem.
   No celular entra um recorte em pé da mesma foto (hero-caneta-cel). */

export default function HeroCena({ children }: { children: ReactNode }) {
  const secRef = useRef<HTMLElement>(null)
  const fotoRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const sec = secRef.current, foto = fotoRef.current
    if (!sec || !foto) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const mouseFino = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    let mx = 0
    const deslocar = () => {
      foto.style.translate = `${(-mx * 26).toFixed(1)}px ${(Math.min(window.scrollY, 700) * 0.1).toFixed(1)}px`
    }
    const aoMover = (e: PointerEvent) => { mx = e.clientX / window.innerWidth - 0.5; deslocar() }
    window.addEventListener('scroll', deslocar, { passive: true })
    if (mouseFino) sec.addEventListener('pointermove', aoMover)
    return () => {
      window.removeEventListener('scroll', deslocar)
      sec.removeEventListener('pointermove', aoMover)
    }
  }, [])

  return (
    <section ref={secRef} className="fg-cena">
      <picture>
        <source media="(max-width: 767px)" srcSet="/hero/hero-caneta-cel.webp" width="590" height="954" />
        <img ref={fotoRef} className="fg-cena-foto" src="/hero/hero-caneta.webp" width="2000" height="741"
          srcSet="/hero/hero-caneta-1200.webp 1200w, /hero/hero-caneta.webp 2000w" sizes="100vw"
          fetchPriority="high" alt="Executivo de terno com uma caneta na mão, capa da F&G Seguro Garantia" aria-hidden="true" />
      </picture>
      {children}
    </section>
  )
}

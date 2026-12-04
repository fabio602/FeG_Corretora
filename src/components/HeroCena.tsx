import { useEffect, useRef, type ReactNode } from 'react'
import Atmosfera from './Atmosfera'

/* Topo da home: foto de obra em movimento.
   O CSS (.fg-cena em index.css) entrega a cena parada e legível, com ou sem JS.
   A névoa, a poeira e a luz vêm de Atmosfera; aqui fica o deslocamento da foto
   com o mouse e com a rolagem. */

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
      <img ref={fotoRef} className="fg-cena-foto" src="/hero/hero-cranes.webp" width="1024" height="768"
        fetchPriority="high" alt="" aria-hidden="true" />
      <Atmosfera escurecer className="fg-cena-ar" />
      {children}
    </section>
  )
}

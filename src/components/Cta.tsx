import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

/* Botão padrão do site: pílula com a seta dentro de um círculo, igual ao da home.
   No hover a seta gira. Estilos em index.css (.fg-btn). */

type Variante = 'bronze' | 'navy' | 'contorno' | 'contorno-claro' | 'claro'
type Extra = { children: string; variante?: Variante; compacto?: boolean; bloco?: boolean }

function classes(variante: Variante, compacto?: boolean, bloco?: boolean, extra = '') {
  return ['fg-btn', `fg-btn--${variante}`, compacto ? 'fg-btn--sm' : '', bloco ? 'fg-btn--bloco' : '', extra]
    .filter(Boolean).join(' ')
}

export function Seta({ tam = 18 }: { tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={tam > 20 ? 1.1 : 1.6} aria-hidden="true">
      <path d="M3 9h12M10 4l5 5-5 5" />
    </svg>
  )
}

export function CtaMiolo({ texto }: { texto: string }) {
  return <><span className="fg-btn-t">{texto}</span><span className="fg-btn-a"><Seta /></span></>
}

export default function Cta(
  { children, variante = 'bronze', compacto, bloco, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & Extra,
) {
  return <a {...rest} className={classes(variante, compacto, bloco, className)}><CtaMiolo texto={children} /></a>
}

export function CtaBotao(
  { children, variante = 'bronze', compacto, bloco, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & Extra,
) {
  return <button {...rest} className={classes(variante, compacto, bloco, className)}><CtaMiolo texto={children} /></button>
}

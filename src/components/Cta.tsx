import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react'

/* Botão padrão do site: pílula com a seta dentro de um círculo.
   No hover o texto rola e a seta gira. Estilos em index.css (.fg-btn). */

type Variante = 'bronze' | 'navy' | 'contorno' | 'claro' | 'vidro'
type Extra = { children: string; variante?: Variante; compacto?: boolean; bloco?: boolean }

function classes(variante: Variante, compacto?: boolean, bloco?: boolean, extra = '') {
  return ['fg-btn', `fg-btn--${variante}`, compacto ? 'fg-btn--sm' : '', bloco ? 'fg-btn--bloco' : '', extra]
    .filter(Boolean).join(' ')
}

export function CtaMiolo({ texto }: { texto: string }) {
  return (
    <>
      <span className="fg-btn-t"><span data-t={texto}>{texto}</span></span>
      <span className="fg-btn-a" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M2 8h11M9 4l4 4-4 4" />
        </svg>
      </span>
    </>
  )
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

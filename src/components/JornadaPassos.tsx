import { useRef, useState, type KeyboardEvent } from 'react'

/* Passo a passo interativo: lista de etapas à esquerda (no celular, em cima)
   e o detalhe da etapa escolhida ao lado. A linha bronze mostra até onde o
   processo avançou. Todo o texto fica no HTML (os painéis inativos só ficam
   ocultos), então o Google e quem está sem JavaScript leem tudo. */

export type PassoJornada = { titulo: string; quem: string; prazo: string; texto: string }

export default function JornadaPassos({ titulo, intro, passos }: { titulo: string; intro: string; passos: PassoJornada[] }) {
  const [ativo, setAtivo] = useState(0)
  const abas = useRef<(HTMLButtonElement | null)[]>([])
  const ultimo = passos.length - 1

  const ir = (i: number, foco = false) => {
    const n = Math.max(0, Math.min(ultimo, i))
    setAtivo(n)
    if (foco) abas.current[n]?.focus()
  }
  const aoTeclar = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); ir(ativo + 1, true) }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); ir(ativo - 1, true) }
    if (e.key === 'Home') { e.preventDefault(); ir(0, true) }
    if (e.key === 'End') { e.preventDefault(); ir(ultimo, true) }
  }
  const progresso = passos.length > 1 ? (ativo / ultimo) * 100 : 100

  return (
    <section id="como-funciona" className="py-16 bg-fg-bg">
      <div className="container">
        <p className="text-xs font-semibold text-fg-bronze uppercase tracking-wide mb-2">Como funciona</p>
        <h2 className="fg-h2 text-fg-navy mb-3">{titulo}</h2>
        <p className="text-base text-gray-700 leading-relaxed mb-10 max-w-2xl">{intro}</p>

        <div className="grid lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Etapas */}
          <div className="lg:col-span-5 relative min-w-0">
            <div className="hidden lg:block absolute left-[19px] top-5 bottom-5 w-px bg-gray-300" aria-hidden="true">
              <div className="w-px bg-fg-bronze transition-all duration-500 ease-out" style={{ height: `${progresso}%` }} />
            </div>
            <div role="tablist" aria-label={titulo} aria-orientation="vertical" onKeyDown={aoTeclar}
              className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 -mx-1 px-1 snap-x">
              {passos.map((p, i) => {
                const sel = i === ativo, feito = i < ativo
                return (
                  <button key={p.titulo} ref={el => { abas.current[i] = el }}
                    role="tab" id={`jornada-aba-${i}`} aria-selected={sel} aria-controls={`jornada-painel-${i}`}
                    tabIndex={sel ? 0 : -1} onClick={() => ir(i)}
                    className={`group relative flex items-center gap-4 shrink-0 snap-start text-left rounded-2xl px-3 py-3 lg:pr-5 transition-colors duration-200
                      ${sel ? 'bg-white shadow-sm' : 'hover:bg-white/60'}`}>
                    <span className={`relative z-10 inline-flex w-10 h-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold border transition-colors duration-200
                      ${sel ? 'bg-fg-navy border-fg-navy text-white' : feito ? 'bg-fg-bronze border-fg-bronze text-white' : 'bg-white border-gray-300 text-fg-navy group-hover:border-fg-bronze'}`}>
                      {feito
                        ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12" /></svg>
                        : String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="pr-2">
                      <span className={`block text-sm md:text-base whitespace-nowrap lg:whitespace-normal ${sel ? 'font-semibold text-fg-navy' : 'text-gray-700'}`}>{p.titulo}</span>
                      <span className="hidden lg:block text-xs text-gray-500 mt-0.5">{p.prazo}</span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Detalhe da etapa */}
          <div className="lg:col-span-7 lg:sticky lg:top-28 min-w-0">
            {passos.map((p, i) => (
              <div key={p.titulo} role="tabpanel" id={`jornada-painel-${i}`} aria-labelledby={`jornada-aba-${i}`}
                hidden={i !== ativo} className="bg-white rounded-2xl shadow-sm p-6 md:p-10 fg-jornada-painel">
                <p className="text-xs font-semibold text-fg-bronze uppercase tracking-wide mb-3">Etapa {i + 1} de {passos.length}</p>
                <h3 className="text-2xl md:text-3xl font-light text-fg-navy mb-5">{p.titulo}</h3>
                <dl className="grid sm:grid-cols-2 gap-4 mb-6">
                  <div className="bg-fg-bg rounded-xl px-4 py-3">
                    <dt className="text-xs text-gray-500 mb-1">Quem faz</dt>
                    <dd className="text-sm font-semibold text-fg-navy">{p.quem}</dd>
                  </div>
                  <div className="bg-fg-bg rounded-xl px-4 py-3">
                    <dt className="text-xs text-gray-500 mb-1">Prazo</dt>
                    <dd className="text-sm font-semibold text-fg-navy">{p.prazo}</dd>
                  </div>
                </dl>
                <p className="text-base text-gray-700 leading-relaxed">{p.texto}</p>

                <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-gray-100">
                  <button type="button" onClick={() => ir(i - 1)} disabled={i === 0}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-fg-navy border border-gray-300 hover:border-fg-navy disabled:opacity-30 disabled:hover:border-gray-300 transition-colors">
                    <span aria-hidden="true">←</span> Anterior
                  </button>
                  <div className="flex gap-1.5" aria-hidden="true">
                    {passos.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all duration-300 ${k === i ? 'w-6 bg-fg-navy' : k < i ? 'w-1.5 bg-fg-bronze' : 'w-1.5 bg-gray-300'}`} />)}
                  </div>
                  <button type="button" onClick={() => ir(i + 1)} disabled={i === ultimo}
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-white bg-fg-navy hover:bg-fg-navy/90 disabled:opacity-30 transition-colors">
                    Próxima <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

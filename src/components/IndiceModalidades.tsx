import { useState } from 'react'
import { Link } from 'react-router-dom'
import Cta from './Cta'
import { routePath } from '../data/routes'

/* Modalidades da home em formato de índice.
   Computador: lista à esquerda e painel fixo à direita, que acompanha a linha
   sob o mouse (foto, detalhes e ações). Celular: cada linha abre no lugar.
   Título e descrição de todas as modalidades ficam sempre no HTML. */

type Mod = { slug: string; title: string; badge?: string; desc: string }
type Detalhe = { quando: string; quanto: string; vigencia: string }

/* Uma foto por modalidade, em public/modalidades/<slug>.webp (1600 px de largura). */
const COM_FOTO = new Set([
  'execucao-contrato', 'licitante', 'locaticia', 'judicial', 'judicial-trabalhista', 'adicional',
  'energia', 'aduaneiro', 'loteamento', 'adiantamento-pagamento', 'trabalhista-previdenciario', 'cartorios',
])
// Fotos em que o assunto fica no alto do quadro: o corte largo ancora pelo topo.
const FOCO: Record<string, string> = { 'trabalhista-previdenciario': 'center 22%' }
const chave = (slug: string) => slug.replace(/^\/seguro-garantia-|\/$/g, '')
const foto = (slug: string) =>
  `/modalidades/${COM_FOTO.has(chave(slug)) ? chave(slug) : 'execucao-contrato'}.webp`
// Versão de 800 px (public/modalidades/<slug>-800.webp) para celular e para o painel.
const fotoSet = (slug: string) => {
  const f = foto(slug)
  return `${f.replace('.webp', '-800.webp')} 800w, ${f} 1600w`
}
const foco = (slug: string) => ({ objectPosition: FOCO[chave(slug)] ?? 'center' })

const telaLarga = () => window.matchMedia('(min-width: 1024px)').matches
const temMouse = () => window.matchMedia('(hover: hover)').matches

function Detalhes({ d }: { d: Detalhe }) {
  return (
    <dl className="fg-idx-det">
      <div><dt>Quando é exigido</dt><dd>{d.quando}</dd></div>
      <div><dt>Quanto costuma ser</dt><dd>{d.quanto}</dd></div>
      <div><dt>Qual a vigência</dt><dd>{d.vigencia}</dd></div>
    </dl>
  )
}

function Acoes({ m, waUrl }: { m: Mod; waUrl: string }) {
  return (
    <div className="fg-idx-acoes">
      <Cta href={waUrl} target="_blank" rel="noopener noreferrer" compacto>Cotar esta modalidade</Cta>
      <Link to={routePath(m.slug)} className="fg-idx-link">Ver a página completa</Link>
    </div>
  )
}

export default function IndiceModalidades(
  { mods, detalhes, waUrl }: { mods: Mod[]; detalhes: Record<string, Detalhe>; waUrl: string },
) {
  // null = nada aberto no celular; no computador o painel mostra a primeira.
  const [sel, setSel] = useState<string | null>(null)
  const ativa = mods.find(m => m.slug === sel) ?? mods[0]
  const nAtiva = mods.indexOf(ativa) + 1
  const detAtiva = detalhes[ativa.slug]

  return (
    <section id="modalidades" className="fg-idx-sec">
      <div className="container reveal">
        <div className="fg-idx-cab">
          <div>
            <span className="text-xs font-semibold text-fg-bronze uppercase tracking-widest">O que fazemos</span>
            <h2>Modalidades de Seguro Garantia</h2>
          </div>
          <p>
            Seja um edital, um contrato privado ou um processo, existe uma modalidade que resolve a exigência sem
            tirar dinheiro do seu caixa. Descobrir qual é a certa para o seu caso é a minha parte.
          </p>
        </div>

        <div className="fg-idx">
          <ol className="fg-idx-lista">
            {mods.map((m, i) => {
              const aberta = sel === m.slug
              const d = detalhes[m.slug]
              return (
                <li key={m.slug}>
                  <button type="button"
                    className={`fg-idx-linha ${ativa.slug === m.slug ? 'is-ativa' : ''}`}
                    aria-expanded={aberta}
                    onMouseEnter={() => { if (temMouse() && telaLarga()) setSel(m.slug) }}
                    onFocus={() => { if (telaLarga()) setSel(m.slug) }}
                    onClick={() => setSel(telaLarga() ? m.slug : aberta ? null : m.slug)}>
                    <span className="fg-idx-n">{String(i + 1).padStart(2, '0')}</span>
                    <span>
                      <h3 className="fg-idx-titulo">{m.title}</h3>
                      <span className="fg-idx-desc">{m.desc}</span>
                    </span>
                    <span className="fg-idx-selo">{m.badge}</span>
                    <svg className="fg-idx-seta" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M2 8h11M9 4l4 4-4 4" />
                    </svg>
                  </button>
                  {aberta && (
                    <div className="fg-idx-movel">
                      <img src={foto(m.slug)} srcSet={fotoSet(m.slug)} sizes="100vw" style={foco(m.slug)}
                        alt={`Foto ilustrativa de ${m.title}`} loading="lazy" width="1600" height="1067" />
                      {d && <Detalhes d={d} />}
                      <Acoes m={m} waUrl={waUrl} />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>

          <aside className="fg-idx-painel" aria-live="polite">
            <div className="fg-idx-fotobox">
              <img key={ativa.slug} className="fg-idx-foto" src={foto(ativa.slug)} srcSet={fotoSet(ativa.slug)}
                sizes="(min-width: 1024px) 45vw, 100vw" style={foco(ativa.slug)}
                alt={`Foto ilustrativa de ${ativa.title}`} loading="lazy" />
              <span className="fg-idx-num" aria-hidden="true">{String(nAtiva).padStart(2, '0')}</span>
            </div>
            {ativa.badge && <p className="fg-idx-selo fg-idx-selo--painel">{ativa.badge}</p>}
            <p className="fg-idx-nome">{ativa.title}</p>
            <Acoes m={ativa} waUrl={waUrl} />
            {detAtiva ? <Detalhes d={detAtiva} /> : <p className="fg-idx-desc">{ativa.desc}</p>}
          </aside>
        </div>
      </div>
    </section>
  )
}

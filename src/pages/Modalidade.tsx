import Cta from '../components/Cta'
import { StepIcon } from '../components/icons/SiteIcons'
import { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { MODALIDADES, WA_URL, FAQ } from '../data/content'
import ModalidadeNova, { type PaginaModalidade } from './ModalidadeNova'
import Guia from '../components/Guia'
import Leituras from '../components/Leituras'
import JornadaPassos, { type PassoJornada } from '../components/JornadaPassos'

type Pergunta = { q: string; a: string }

export default function Modalidade() {
  const { pathname } = useLocation()
  // m.slug termina com '/' (ex: '/seguro-garantia-licitante/')
  // pathname também termina com '/' porque o servidor + normalizer garantem
  const mod = MODALIDADES.find(m => m.slug === pathname)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  // Modalidades com o modelo novo (campo `pagina` em content.ts)
  if (mod && 'pagina' in mod && mod.pagina) {
    return <ModalidadeNova mod={{ ...mod, pagina: mod.pagina as PaginaModalidade }} />
  }

  if (!mod) return (
    <div className="pt-32 pb-20 text-center">
      <h1 className="fg-h1 text-fg-navy">Página não encontrada</h1>
      <Link to="/" className="text-fg-bronze mt-4 inline-block">← Voltar para home</Link>
    </div>
  )

  return (
    <>
      <Helmet>
        <title>{mod.seoTitle}</title>
        <meta name="description" content={mod.seoDesc} />
        <link rel="canonical" href={`https://fegsegurogarantia.com.br${mod.slug}`} />
        <meta property="og:title" content={mod.seoTitle} />
        <meta property="og:description" content={mod.seoDesc} />
        <meta property="og:url" content={`https://fegsegurogarantia.com.br${mod.slug}`} />
      </Helmet>

      {/* HERO */}
      <section className="pt-32 pb-16 bg-fg-bg">
        <div className="container max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-xs text-gray-400 mb-6">
            <Link to="/">Home</Link> › <Link to="/#modalidades">Modalidades</Link> › <span>{mod.title}</span>
          </nav>
          <span className="inline-block bg-fg-bronze/10 text-fg-bronze text-xs font-semibold px-3 py-1 rounded-full mb-4">{mod.badge}</span>
          <h1 className="fg-h1 text-fg-navy mb-4">
            {mod.heading} <span className="text-fg-bronze">{mod.headingHighlight}</span>
          </h1>
          <p className={`text-base text-gray-600 leading-relaxed mb-8 ${'pontos' in mod ? 'max-w-[72ch]' : ''}`}>{mod.fullDesc}</p>
          <div className="flex flex-wrap items-center gap-3">
            {'cta' in mod && mod.cta && (
              <Cta href={mod.cta.href} target="_blank" rel="noopener noreferrer" variante="navy">{mod.cta.texto}</Cta>
            )}
            <Cta href={WA_URL} target="_blank" rel="noopener noreferrer">Cotar Seguro Garantia</Cta>
          </div>
        </div>
      </section>

      {/* PONTOS: o texto longo quebrado em blocos curtos */}
      {'pontos' in mod && mod.pontos && (
        <section className="py-16 bg-white border-b border-gray-100">
          <div className="container max-w-3xl">
            <h2 className="fg-h2 text-fg-navy mb-8">{mod.pontosTitulo}</h2>
            <div className={`grid sm:grid-cols-2 gap-4 ${mod.pontos.length === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
              {mod.pontos.map((p, i) => (
                <div key={p.titulo} className="reveal" style={{ transitionDelay: `${i * 80}ms` }}>
                  <div className="fg-ponto">
                    <span className="fg-ponto-topo" aria-hidden="true" />
                    <div className="fg-ponto-n">{String(i + 1).padStart(2, '0')}</div>
                    <h3 className="font-bold text-fg-navy mb-1.5">{p.titulo}</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">{p.texto}</p>
                  </div>
                </div>
              ))}
            </div>
            {'pontosNota' in mod && mod.pontosNota && <p className="text-sm text-gray-500 leading-relaxed mt-6">{mod.pontosNota}</p>}
          </div>
        </section>
      )}

      {/* BENEFÍCIOS */}
      <section className="py-16 bg-white">
        <div className="container max-w-3xl">
          <h2 className="fg-h2 text-fg-navy mb-8">Por que escolher o Seguro Garantia?</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {mod.benefits.map(b => (
              <div key={b} className="reveal fg-beneficio flex items-start gap-3 bg-fg-bg rounded-xl p-4">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8B5E3C" strokeWidth="2.5" className="mt-0.5 shrink-0" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                <span className="text-sm text-gray-700">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PARA QUEM É (opcional) */}
      {'paraQuem' in mod && mod.paraQuem && (
        <section className="py-16 bg-white border-t border-gray-100">
          <div className="container">
            <h2 className="fg-h2 text-fg-navy mb-8">{mod.paraQuemTitulo}</h2>
            <div className={`grid md:grid-cols-2 gap-5 ${mod.paraQuem.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
              {mod.paraQuem.map(q => (
                <div key={q.titulo} className="reveal bg-fg-bg rounded-2xl p-6">
                  <h3 className="font-bold text-fg-navy text-lg mb-2">{q.titulo}</h3>
                  <p className="text-sm text-gray-700 leading-relaxed">{q.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* COMO FUNCIONA: passo a passo interativo quando a modalidade tem `jornada` */}
      {'jornada' in mod && mod.jornada ? (
        <JornadaPassos titulo={mod.jornada.titulo} intro={mod.jornada.intro} passos={mod.jornada.passos as PassoJornada[]} />
      ) : (
      <section className="py-16 bg-fg-bg">
        <div className="container max-w-3xl">
          <h2 className="fg-h2 text-fg-navy mb-8">Como funciona</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {mod.steps.map((s, i) => (
              <div key={i} className="reveal" style={{ transitionDelay: `${i * 100}ms` }}>
              <div className="fg-passo bg-white rounded-2xl p-6 text-center shadow-sm h-full">
                <div className="flex justify-center mb-3"><StepIcon emoji={s.icon} className="w-7 h-7 text-fg-navy" /></div>
                <h3 className="font-bold text-fg-navy text-sm mb-2">{s.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
              </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* GUIA EDUCATIVO (opcional) */}
      {'guia' in mod && mod.guia && <Guia guia={mod.guia} />}

      {/* FAQ */}
      <section className="py-16 bg-white">
        <div className="container max-w-3xl">
          <h2 className="fg-h2 text-fg-navy mb-8">Perguntas frequentes</h2>
          <div className="space-y-3">
            {(('faq' in mod && mod.faq ? mod.faq : FAQ.slice(0, 5)) as Pergunta[]).map((item, i) => (
              <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full text-left px-5 py-4 flex justify-between items-center font-medium text-fg-navy text-sm"
                  aria-expanded={openFaq === i}>
                  {item.q}
                  <span className="ml-4 text-fg-bronze text-lg leading-none">{openFaq === i ? '−' : '+'}</span>
                </button>
                <div hidden={openFaq !== i} className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">{item.a}</div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3">
            {'guiaLink' in mod && mod.guiaLink && (
              <a href={mod.guiaLink.href} className="text-fg-bronze font-semibold text-sm hover:underline">
                {mod.guiaLink.texto} →
              </a>
            )}
            <Link to="/perguntas-frequentes/" className="text-fg-bronze font-semibold text-sm hover:underline">
              Ver todas as perguntas →
            </Link>
          </div>
        </div>
      </section>

      {/* ARTIGOS DO BLOG */}
      <Leituras slug={mod.slug} />

      {/* CTA */}
      <section className="py-16 bg-fg-navy text-white text-center">
        <div className="container max-w-xl">
          <h2 className="fg-h2 mb-3">Pronto para emitir sua apólice?</h2>
          <p className="text-blue-200 mb-6 text-sm">Cotação e resposta em minutos pelo WhatsApp.</p>
          <Cta href={WA_URL} target="_blank" rel="noopener noreferrer" variante="claro">Falar pelo WhatsApp</Cta>
        </div>
      </section>
    </>
  )
}

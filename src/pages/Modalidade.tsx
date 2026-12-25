import Cta from '../components/Cta'
import { useLocation, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { MODALIDADES, WA_NUMBER, WA_URL, FAQ, AVALIACOES_DESTAQUE, GOOGLE_REVIEWS_URL } from '../data/content'
import Guia, { type GuiaModalidade } from '../components/Guia'
import Blocos from '../components/Blocos'
import Leituras from '../components/Leituras'
import Perguntas, { type Pergunta } from '../components/Perguntas'
import JornadaPassos, { type PassoJornada } from '../components/JornadaPassos'

// Página de modalidade: um modelo só para as 12, com o mesmo visual da home (legacy/index.html).
// Os textos vêm de src/data/content.ts. Modalidade com o campo `pagina` usa os textos de lá;
// as outras usam os campos soltos (heading, fullDesc, benefits, steps...).

type Bloco = { titulo: string; texto: string }
type Pagina = {
  sobretitulo: string; titulo: string; tituloDestaque: string; subtitulo: string
  waTexto: string; ctaPrimario: string; formularioHref: string
  tituloBeneficios: string; beneficios?: string[]
  prazo?: { valor: string; frase: string }
  guia?: GuiaModalidade; passos: Bloco[]; faq: Pergunta[]; ctaFinal: string
}
type Mod = {
  title: string; slug: string; seoTitle: string; seoDesc: string; badge: string
  heading: string; headingHighlight: string; fullDesc: string; benefits: string[]
  steps: { title: string; desc: string }[]
  pagina?: Pagina; guia?: GuiaModalidade; faq?: Pergunta[]
  pontosTitulo?: string; pontos?: Bloco[]; pontosNota?: string
  paraQuemTitulo?: string; paraQuem?: Bloco[]
  jornada?: { titulo: string; intro: string; passos: PassoJornada[] }
  guiaLink?: { texto: string; href: string }; cta?: { texto: string; href: string }
}

// Foto de capa (public/home/, com a versão -cel para o celular)
const FOTO: Record<string, string> = {
  '/seguro-garantia-licitante/': 'licitante',
  '/seguro-garantia-execucao-contrato/': 'contrato-galpao',
  '/seguro-garantia-judicial/': 'judicial',
  '/seguro-garantia-judicial-trabalhista/': 'judicial-trabalhista',
  '/seguro-garantia-locaticia/': 'locaticia',
  '/seguro-garantia-energia/': 'energia',
  '/seguro-garantia-adicional/': 'adicional',
  '/seguro-garantia-adiantamento-pagamento/': 'adiantamento-pagamento',
  '/seguro-garantia-aduaneiro/': 'aduaneiro',
  '/seguro-garantia-loteamento/': 'loteamento',
  '/seguro-garantia-trabalhista-previdenciario/': 'trabalhista-previdenciario',
  '/seguro-garantia-cartorios/': 'cartorios-arquivo',
}

// Simulador do site só nas modalidades que ele calcula
const SIMULADOR: Record<string, string> = {
  '/seguro-garantia-licitante/': '/simulador/',
  '/seguro-garantia-execucao-contrato/': '/simulador/?tipo=contrato',
}

const RESSALVA = 'Prazo após o recebimento dos documentos, sujeito à análise e aceitação da seguradora.'
const externo = { target: '_blank', rel: 'noopener noreferrer' }

export default function Modalidade() {
  const { pathname } = useLocation()
  const m = (MODALIDADES as unknown as Mod[]).find(x => x.slug === pathname)

  if (!m) return (
    <div className="m-sec pt-32">
      <h1 className="m-h2">Página não encontrada</h1>
      <a href="/">Voltar para a home</a>
    </div>
  )

  const p = m.pagina
  const wa = p ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(p.waTexto)}` : WA_URL
  const cta = p?.ctaPrimario ?? 'Cotar Seguro Garantia'
  const formulario = p?.formularioHref ?? '/#formulario'
  const passos = p?.passos ?? m.steps.map(s => ({ titulo: s.title, texto: s.desc }))
  const guia = p?.guia ?? m.guia
  const prazo = p ? p.prazo ?? { valor: 'até 2h', frase: 'Emissão em até 2 horas.' } : null
  const foto = FOTO[m.slug]
  const url = `https://fegsegurogarantia.com.br${m.slug}`

  return (
    <>
      <Helmet>
        <title>{m.seoTitle}</title>
        <meta name="description" content={m.seoDesc} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={m.seoTitle} />
        <meta property="og:description" content={m.seoDesc} />
        <meta property="og:url" content={url} />
      </Helmet>

      {/* CAPA */}
      <section className="m-capa">
        <picture>
          <source media="(max-width: 500px)" srcSet={`/home/${foto}-cel.webp`} />
          <img src={`/home/${foto}.webp`} alt="" fetchPriority="high" />
        </picture>
        <div className="m-capa-txt">
          <nav aria-label="Você está em" className="m-trilha">
            <a href="/">Home</a><a href="/#modalidades">Modalidades</a><span aria-current="page">{m.title}</span>
          </nav>
          <h1>{p?.titulo ?? m.heading} <span>{p?.tituloDestaque ?? m.headingHighlight}</span></h1>
          <p>{p?.subtitulo ?? m.fullDesc}</p>
          <div className="m-acoes">
            {m.cta && <Cta href={m.cta.href} {...externo}>{m.cta.texto}</Cta>}
            <Cta href={wa} {...externo} variante={m.cta ? 'contorno-claro' : 'bronze'}>{cta}</Cta>
            {!m.cta && <a className="m-link" href={formulario}>Prefiro preencher um formulário</a>}
          </div>
        </div>
      </section>

      {/* DADOS */}
      <ul className="m-dados">
        <li>{(p?.sobretitulo ?? m.badge).replace(' · ', ', ')}</li>
        {prazo && <li>{prazo.frase.replace(/\.$/, '')}<sup>*</sup></li>}
        <li><a href={GOOGLE_REVIEWS_URL} {...externo}>Nota 5,0 no Google</a></li>
        <li>Registro SUSEP 242160653</li>
        {SIMULADOR[m.slug] && <li><a href={SIMULADOR[m.slug]}>Simular o valor</a></li>}
      </ul>

      {/* VANTAGENS */}
      <section className="m-sec m-dupla">
        <h2 className="m-h2">{p?.tituloBeneficios ?? 'Por que escolher o Seguro Garantia?'}</h2>
        <ul className="m-lista">
          {(p?.beneficios ?? m.benefits).map(b => <li key={b}>{b}</li>)}
        </ul>
      </section>

      {!p && m.pontos && (
        <section className="m-sec m-cinza">
          <h2 className="m-h2">{m.pontosTitulo}</h2>
          <Blocos itens={m.pontos} />
          {m.pontosNota && <p className="m-nota">{m.pontosNota}</p>}
        </section>
      )}

      {m.paraQuem && (
        <section className="m-sec">
          <h2 className="m-h2">{m.paraQuemTitulo}</h2>
          <Blocos itens={m.paraQuem} />
        </section>
      )}

      {/* COMO FUNCIONA */}
      {m.jornada ? (
        <JornadaPassos titulo={m.jornada.titulo} intro={m.jornada.intro} passos={m.jornada.passos} />
      ) : (
        <section id="como-funciona" className={`m-sec ${!p && m.pontos ? '' : 'm-cinza'}`}>
          <h2 className="m-h2">{p ? 'Três passos, tudo digital' : 'Como funciona'}</h2>
          <ol className="m-passos">
            {passos.map((s, i) => (
              <li key={s.titulo}><b aria-hidden="true">{i + 1}</b><h3>{s.titulo}</h3><p>{s.texto}</p></li>
            ))}
          </ol>
          {prazo && <p className="m-nota">* {RESSALVA}</p>}
        </section>
      )}

      {/* QUEM ATENDE */}
      <section className="m-fabio">
        <picture>
          <source media="(max-width:1000px)" srcSet="/home/fabio-estudio-celular.webp" width={840} height={980} />
          <img src="/home/fabio-estudio.webp" width={2020} height={1235} loading="lazy" decoding="async" alt="Fábio Lima sorrindo, de terno azul" />
        </picture>
        <div>
          <h2>Sou o Fábio Lima <span>Seu consultor para estruturar o Seguro Garantia</span></h2>
          <p>Acompanho pessoalmente cada apólice, da leitura do documento até a entrega.</p>
          <Cta href={wa} {...externo}>Falar comigo</Cta>
        </div>
      </section>

      {/* AVALIAÇÕES */}
      <section className="m-sec">
        <div className="m-topo">
          <h2 className="m-h2">Quem já contratou</h2>
          <a className="m-link" href={GOOGLE_REVIEWS_URL} {...externo}>Ver todas no Google</a>
        </div>
        <div className="m-blocos">
          {AVALIACOES_DESTAQUE.map(r => (
            <figure key={r.nome}>
              <blockquote>{r.texto}</blockquote>
              <figcaption><span role="img" aria-label="5 estrelas">★★★★★</span> {r.nome}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {guia && <Guia guia={guia} />}

      {/* PERGUNTAS */}
      <section className="m-sec m-cinza">
        <h2 className="m-h2">Perguntas frequentes</h2>
        <Perguntas itens={p?.faq ?? m.faq ?? FAQ.slice(0, 5)} />
        <div className="m-links">
          {m.guiaLink && <a className="m-link" href={m.guiaLink.href}>{m.guiaLink.texto}</a>}
          <Link className="m-link" to="/perguntas-frequentes/">Ver todas as perguntas</Link>
        </div>
      </section>

      <Leituras slug={m.slug} />

      {/* CONVITE FINAL */}
      <section className="m-fim">
        <h2>{p?.ctaFinal ?? 'Vamos cotar a sua?'}</h2>
        <div>
          <p>{prazo ? `${prazo.frase} ${RESSALVA}` : 'Me chame no WhatsApp e conte o que você precisa garantir.'}</p>
          <div className="m-acoes">
            <Cta href={wa} {...externo} variante="navy">{cta}</Cta>
            <a className="m-link" href={formulario}>Prefiro preencher um formulário</a>
          </div>
        </div>
      </section>
    </>
  )
}

import { Helmet } from 'react-helmet-async'
import { WA_URL } from '../data/content'

// Os portais ficam no HUB (hub.fegsegurogarantia.com). Esta pagina e' so a porta
// de entrada pelo site: cliente de um lado, parceiro do outro.
const PORTAL_CLIENTE  = 'https://hub.fegsegurogarantia.com/apolices.html'
const PORTAL_PARCEIRO = 'https://hub.fegsegurogarantia.com/parceiros-login.html'
const HUB_EQUIPE      = 'https://hub.fegsegurogarantia.com/'

const PORTAS = [
  {
    rotulo: 'Sou cliente',
    titulo: 'Área do Cliente',
    texto: 'Veja as apólices da sua empresa, baixe a segunda via do boleto, o comprovante de pagamento e a nota fiscal.',
    itens: ['Entre com o CNPJ da empresa', 'Receba um código no e-mail do cadastro', 'Sem senha para lembrar'],
    botao: 'Acessar a Área do Cliente',
    href: PORTAL_CLIENTE,
    destaque: true,
  },
  {
    rotulo: 'Sou parceiro',
    titulo: 'Portal do Parceiro',
    texto: 'Para consultores de licitação, imobiliárias e empresas parceiras da F&G.',
    itens: ['Envie demandas e acompanhe cotações', 'Aprove minutas e baixe apólices', 'Consulte comissões e repasses'],
    botao: 'Acessar o Portal do Parceiro',
    href: PORTAL_PARCEIRO,
    destaque: false,
  },
]

export default function AreaCliente() {
  return (
    <>
      <Helmet>
        <title>Área do Cliente e Portal do Parceiro | F&G Seguro Garantia</title>
        <meta name="description" content="Acesse as apólices, boletos e comprovantes da sua empresa na Área do Cliente da F&G Seguro Garantia, ou entre no Portal do Parceiro." />
        <link rel="canonical" href="https://fegsegurogarantia.com.br/area-do-cliente/" />
      </Helmet>
      <section className="pt-32 pb-20 bg-fg-bg min-h-screen">
        <div className="container">
          <h1 className="text-4xl font-extrabold text-fg-navy mb-2">Acesse a sua área</h1>
          <p className="text-gray-600 mb-10 max-w-2xl">Escolha por onde entrar. Cada acesso mostra só o que é seu.</p>

          <div className="grid gap-6 md:grid-cols-2">
            {PORTAS.map(p => (
              <div key={p.titulo}
                className={`rounded-2xl p-8 lg:p-10 flex flex-col gap-5 border ${p.destaque
                  ? 'bg-fg-navy text-white border-fg-navy'
                  : 'bg-white text-fg-navy border-gray-200'}`}>
                <p className={`text-sm font-semibold ${p.destaque ? 'text-fg-beige' : 'text-gray-500'}`}>{p.rotulo}</p>
                <h2 className="text-3xl font-extrabold leading-tight">{p.titulo}</h2>
                <p className={`text-base leading-relaxed ${p.destaque ? 'text-white/85' : 'text-gray-600'}`}>{p.texto}</p>
                <ul className={`space-y-2 text-[15px] ${p.destaque ? 'text-white/90' : 'text-gray-700'}`}>
                  {p.itens.map(i => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-fg-orange shrink-0" aria-hidden="true" />
                      {i}
                    </li>
                  ))}
                </ul>
                <a href={p.href}
                  className={`mt-auto inline-flex items-center justify-center min-h-[52px] px-6 rounded-xl font-semibold text-base transition-opacity hover:opacity-90 ${p.destaque
                    ? 'bg-fg-orange text-white'
                    : 'bg-fg-navy text-white'}`}>
                  {p.botao}
                </a>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-gray-600">
            <p>Ainda não é cliente?{' '}
              <a href={WA_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-fg-navy underline">Solicite uma cotação</a>
            </p>
            <p>É da equipe F&G?{' '}
              <a href={HUB_EQUIPE} className="font-semibold text-fg-navy underline">Acessar o HUB</a>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

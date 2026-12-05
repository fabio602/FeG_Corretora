import { Helmet } from 'react-helmet-async'
import { WA_URL } from '../data/content'

// Pagina "Fazer login": a pessoa escolhe em qual portal quer entrar. Os tres portais
// ficam no HUB (hub.fegsegurogarantia.com); aqui e' so a porta de entrada pelo site.
const PORTAIS = [
  {
    titulo: 'Área do Cliente',
    para: 'Sou cliente',
    texto: 'Apólices, boletos, segunda via e comprovantes da sua empresa. Entra com o CNPJ e um código no e-mail.',
    href: 'https://hub.fegsegurogarantia.com/apolices.html',
    icone: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></>,
  },
  {
    titulo: 'Portal do Parceiro',
    para: 'Sou parceiro',
    texto: 'Para empresas parceiras da F&G: demandas, cotações, minutas e repasses.',
    href: 'https://hub.fegsegurogarantia.com/parceiros-login.html',
    icone: <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.9c2.3.3 3.9 1.9 4.5 4.6"/></>,
  },
  {
    titulo: 'Portal do Corretor',
    para: 'Sou da equipe F&G',
    texto: 'Acesso interno da equipe da F&G Seguro Garantia.',
    href: 'https://hub.fegsegurogarantia.com/',
    icone: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></>,
  },
]

export default function AreaCliente() {
  return (
    <>
      <Helmet>
        <title>Fazer login | Área do Cliente, Portal do Parceiro e Portal do Corretor | F&G Seguro Garantia</title>
        <meta name="description" content="Escolha em qual portal da F&G Seguro Garantia você quer entrar: Área do Cliente, Portal do Parceiro ou Portal do Corretor." />
        <link rel="canonical" href="https://fegsegurogarantia.com.br/area-do-cliente/" />
      </Helmet>
      <section className="pt-28 lg:pt-32 pb-20 bg-fg-bg min-h-screen">
        <div className="container">
          <h1 className="fg-h1 text-fg-navy mb-2">Em qual portal você quer entrar?</h1>
          <p className="text-gray-600 mb-6 lg:mb-10 max-w-2xl">Escolha o seu acesso. Cada portal mostra só o que é seu.</p>

          {/* No celular cada portal é uma linha (ícone, nome e seta), para os três
              caberem na primeira tela. De 1024px para cima voltam a ser cartões. */}
          <div className="grid gap-3 lg:gap-5 lg:grid-cols-3">
            {PORTAIS.map(p => (
              <a key={p.titulo} href={p.href}
                className="group relative flex items-center gap-4 rounded-2xl bg-white border border-gray-200 p-4
                           lg:flex-col lg:items-stretch lg:p-8 lg:min-h-[280px]
                           transition-all duration-200 ease-out motion-reduce:transition-none
                           hover:-translate-y-1 hover:border-fg-navy hover:shadow-xl
                           focus-visible:-translate-y-1 focus-visible:border-fg-navy focus-visible:shadow-xl">
                <span className="w-12 h-12 lg:w-16 lg:h-16 shrink-0 rounded-xl lg:rounded-2xl flex items-center justify-center bg-fg-navy/5 text-fg-navy
                                 transition-colors duration-200 group-hover:bg-fg-navy group-hover:text-white
                                 group-focus-visible:bg-fg-navy group-focus-visible:text-white">
                  <svg className="w-6 h-6 lg:w-8 lg:h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
                    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p.icone}</svg>
                </span>
                <span className="flex flex-col flex-1 min-w-0 lg:contents">
                  <span className="text-xs lg:text-sm font-semibold text-gray-500">{p.para}</span>
                  <span className="text-lg lg:text-2xl font-extrabold text-fg-navy leading-tight lg:-mt-2">{p.titulo}</span>
                  <span className="hidden lg:block text-[15px] leading-relaxed text-gray-600">{p.texto}</span>
                </span>
                <span className="shrink-0 lg:mt-auto inline-flex items-center gap-2 text-[15px] font-semibold text-fg-bronze">
                  <span className="sr-only lg:not-sr-only">Entrar</span>
                  <svg className="w-5 h-5 lg:w-4 lg:h-4 transition-transform duration-200 motion-reduce:transition-none group-hover:translate-x-1.5 group-focus-visible:translate-x-1.5"
                    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6"/>
                  </svg>
                </span>
              </a>
            ))}
          </div>

          <p className="mt-10 text-sm text-gray-600">Ainda não é cliente?{' '}
            <a href={WA_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-fg-navy underline">Solicite uma cotação</a>
          </p>
        </div>
      </section>
    </>
  )
}

import Cta from './Cta'
import { routePath } from '../data/routes'
import { useState, useEffect, useRef } from 'react'
import LogoHorizontal from './icons/LogoHorizontal'
import { useNavigate, useLocation } from 'react-router-dom'
import { WA_URL, MODALIDADES } from '../data/content'

// Os tres acessos ficam num unico botao "Fazer login" (decisao do Fabio em 03/12/2026):
// quatro botoes lado a lado nao cabem em notebook, e o parceiro nao procura o portal
// dele dentro de "Area do cliente". No celular os tres aparecem direto no menu.
const LOGIN = '/area-do-cliente'

const PORTAIS = [
  {
    titulo: 'Área do cliente',
    desc: 'Apólices, boletos e segunda via',
    href: 'https://hub.fegsegurogarantia.com/apolices.html',
    icone: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></>,
  },
  {
    titulo: 'Portal do Parceiro',
    desc: 'Demandas, cotações e repasses',
    href: 'https://hub.fegsegurogarantia.com/parceiros-login.html',
    icone: <><circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.9c2.3.3 3.9 1.9 4.5 4.6"/></>,
  },
  {
    titulo: 'Portal do Corretor',
    desc: 'Acesso da equipe F&G',
    href: 'https://hub.fegsegurogarantia.com/',
    icone: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></>,
  },
]


export default function Navbar() {
  const [open, setOpen]         = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [portaisOpen, setPortaisOpen] = useState(false)
  const portaisRef = useRef<HTMLDivElement>(null)
  const portaisTimer = useRef<number | undefined>(undefined)
  const navigate   = useNavigate()
  const location   = useLocation()
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  // Nas páginas de modalidade o menu começa transparente, sobre a foto da capa.
  const sobreFoto = !scrolled && MODALIDADES.some(m => m.slug === location.pathname)

  // Scroll shadow
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', h, { passive: true })
    return () => window.removeEventListener('scroll', h)
  }, [])

  // Scroll lock + scrollbar-shift compensation + ESC
  useEffect(() => {
    if (!open) {
      document.body.style.overflow  = ''
      document.body.style.paddingRight = ''
      window.dispatchEvent(new CustomEvent('navmenu', { detail: { open: false } }))
      return
    }
    const sb = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow  = 'hidden'
    if (sb > 0) document.body.style.paddingRight = `${sb}px`
    window.dispatchEvent(new CustomEvent('navmenu', { detail: { open: true } }))
    requestAnimationFrame(() => closeBtnRef.current?.focus())

    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onEsc)
    return () => {
      window.removeEventListener('keydown', onEsc)
      document.body.style.overflow  = ''
      document.body.style.paddingRight = ''
    }
  }, [open])

  // Close drawer + collapse submenu on route change
  useEffect(() => { setOpen(false); setModalOpen(false); setPortaisOpen(false) }, [location.pathname])

  // Menu "Fazer login" (desktop): fecha com ESC e com clique fora.
  useEffect(() => {
    if (!portaisOpen) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPortaisOpen(false) }
    const onDown = (e: MouseEvent) => {
      if (portaisRef.current && !portaisRef.current.contains(e.target as Node)) setPortaisOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => { window.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown) }
  }, [portaisOpen])

  // Abre ao passar o mouse; ao sair espera um instante, para dar tempo de chegar ao painel.
  const abrirPortais = () => { window.clearTimeout(portaisTimer.current); setPortaisOpen(true) }
  const fecharPortais = () => { portaisTimer.current = window.setTimeout(() => setPortaisOpen(false), 180) }

  // Rotas do React trocam sem recarregar. A home e o blog são HTML próprio: link comum.
  function ir(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    setOpen(false)
    navigate(routePath(href))
  }

  // Shared link style for drawer items
  const drawerLink = 'flex items-center min-h-[48px] py-1 text-[17px] font-medium border-b border-white/10 text-white/90 hover:text-white active:opacity-70 transition-colors'

  return (
    <>
      {/* ── Menu ──────────────────────────────────────────────────────── */}
      <header className={`fg-nav ${sobreFoto ? 'fg-nav--foto' : ''}`}>
        <div className="fg-nav-in">
          <a href="/" aria-label="F&G Seguro Garantia, ir para a home"><LogoHorizontal className="fg-nav-logo" /></a>

          <nav className="fg-nav-links" aria-label="Menu principal">
            <div className="fg-nav-mod">
              <a href="/#modalidades">Modalidades</a>
              {/* Todas as modalidades: a capa fica limpa e os links seguem no HTML */}
              <div className="fg-nav-painel"><div className="fg-nav-mods">
                {MODALIDADES.map(m => (
                  <a key={m.slug} href={routePath(m.slug)} onClick={e => ir(e, m.slug)}>{m.title}</a>
                ))}
              </div></div>
            </div>
            <a href="/#caucao">Simulação</a>
            <a href="/#quem">Conheça seu especialista</a>
            <a href="/blog/">Blog</a>
          </nav>

          <div className="fg-nav-dir">
            {/* Clique: página "Em qual portal você quer entrar?". Mouse ou teclado: os três atalhos. */}
            <div ref={portaisRef} className="fg-nav-login" onMouseEnter={abrirPortais} onMouseLeave={fecharPortais}
              onFocus={abrirPortais} onBlur={fecharPortais}>
              <a href={routePath(LOGIN)} onClick={e => ir(e, LOGIN)} className="fg-chip"
                aria-expanded={portaisOpen} aria-controls="menu-portais" aria-haspopup="true">Fazer login</a>
              <div id="menu-portais" className={`fg-nav-painel ${portaisOpen ? 'on' : ''}`}><div>
                {PORTAIS.map(p => (
                  <a key={p.titulo} href={p.href} tabIndex={portaisOpen ? 0 : -1}>{p.titulo}<small>{p.desc}</small></a>
                ))}
              </div></div>
            </div>
            <div className="fg-nav-cta"><Cta href={WA_URL} target="_blank" rel="noopener noreferrer" compacto>Cotar Seguro Garantia</Cta></div>
            <button className="fg-nav-burger" onClick={() => setOpen(o => !o)}
              aria-label={open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
              aria-expanded={open} aria-controls="mobile-drawer" aria-haspopup="dialog">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 7h16M2 13h16" /></svg>
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile drawer (full screen) ───────────────────────────────── */}
      <div
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu de navegação"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-0 z-[200] bg-fg-navy text-white flex flex-col lg:hidden
                    transition-transform duration-300 ease-out
                    ${open ? 'translate-x-0' : 'translate-x-full'}`}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <LogoHorizontal className="h-[46px] w-auto text-[#EAC8AC]" />
          </div>
          <button
            ref={closeBtnRef}
            onClick={() => setOpen(false)}
            aria-label="Fechar menu de navegação"
            className="p-3 -mr-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Scrollable links */}
        <nav className="flex-1 overflow-y-auto px-5 py-2" aria-label="Menu mobile">

          <a href="/" className={drawerLink}>Início</a>

          <a href="/#quem" className={drawerLink}>
            Conheça seu especialista
          </a>

          {/* Modalidades — accordion */}
          <div className="border-b border-white/10">
            <button
              onClick={() => setModalOpen(o => !o)}
              aria-expanded={modalOpen}
              aria-controls="mobile-modalities"
              className="flex items-center justify-between w-full min-h-[48px] py-1
                         text-[17px] font-medium text-white/90 hover:text-white
                         active:opacity-70 transition-colors"
            >
              Modalidades
              <svg
                className={`w-5 h-5 text-white/50 transition-transform duration-200
                            ${modalOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"
              >
                <path fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd" />
              </svg>
            </button>

            <div
              id="mobile-modalities"
              className={`overflow-hidden transition-[max-height] duration-300 ease-out
                          ${modalOpen ? 'max-h-[60rem]' : 'max-h-0'}`}
            >
              {MODALIDADES.map(m => (
                <a
                  key={m.slug}
                  href={routePath(m.slug)}
                  onClick={e => ir(e, m.slug)}
                  className="flex items-center gap-3 min-h-[48px] pl-4 text-[15px]
                             font-medium text-white/70 hover:text-white border-b border-white/5
                             last:border-0 active:opacity-70 transition-colors"
                >
                  <span className="w-1 h-1 rounded-full bg-fg-bronze shrink-0" aria-hidden="true" />
                  {m.title}
                </a>
              ))}
            </div>
          </div>

          <a href="/#caucao" className={drawerLink}>
            Simulação
          </a>

          <a href="/blog/" className={drawerLink}>Blog</a>

          <p className="pt-5 pb-1 text-[13px] font-medium text-fg-beige">Fazer login</p>
          {PORTAIS.map(p => (
            <a key={p.titulo} href={p.href} onClick={() => setOpen(false)}
              className="flex items-center gap-3 min-h-[60px] py-2 border-b border-white/10 last:border-0 active:opacity-70 transition-opacity">
              <span className="w-10 h-10 rounded-xl bg-white/10 text-fg-beige flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
                  strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p.icone}</svg>
              </span>
              <span className="min-w-0">
                <span className="block text-[16px] font-medium text-white/90">{p.titulo}</span>
                <span className="block text-[13px] text-white/55">{p.desc}</span>
              </span>
            </a>
          ))}
        </nav>

        {/* Bottom CTA */}
        <div className="px-5 pb-10 pt-3 shrink-0 border-t border-white/10">
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-3 w-full min-h-[56px] rounded-full
                       bg-fg-beige text-fg-navy font-medium text-[17px]
                       active:opacity-80 transition-opacity"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Cotar Seguro Garantia
          </a>
        </div>
      </div>
    </>
  )
}

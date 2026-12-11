import { Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import WhatsAppButton from './components/WhatsAppButton'
import { RevealEngine } from './components/Motion'
import { MODALIDADES } from './data/content'
// As páginas vão no mesmo pacote (vite.config: manualChunks único), então lazy()
// não economizava nada e ainda fazia o Suspense trocar o HTML pré-renderizado por
// uma tela branca com o escudo no primeiro carregamento.
import Home from './pages/Home'
import Modalidade from './pages/Modalidade'
import FAQPage from './pages/FAQ'
import Blog from './pages/Blog'
import BlogArticle from './pages/BlogArticle'
import AreaCliente from './pages/AreaCliente'


function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center" role="status" aria-label="Carregando">
      <span className="fg-escudo-carregando" aria-hidden="true" />
    </div>
  )
}

// Normaliza trailing slash: garante que qualquer navegação client-side
// chegue ao React Router com barra final (espelhando o comportamento do servidor).
// Usa replace para não poluir o histórico.
function TrailingSlashNormalizer() {
  const { pathname, search, hash } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (pathname !== '/' && !pathname.endsWith('/')) {
      navigate(pathname + '/' + search + hash, { replace: true })
    }
  }, [pathname, navigate, search, hash])

  return null
}

function AppInner() {
  return (
    <>
      <TrailingSlashNormalizer />
      <ScrollToTop />
      <RevealEngine />
      <Navbar />
      <main>
        <Suspense fallback={<Spinner />}>
          <Routes>
            <Route path="/" element={<Home />} />

            {/* Modalidades — rota dinâmica captura o sufixo do slug.
                /seguro-garantia-:slug/ → slug='licitante', 'execucao-contrato', etc. */}

            <Route path="/perguntas-frequentes/" element={<FAQPage />} />
            <Route path="/blog/" element={<Blog />} />
            <Route path="/blog/:slug/" element={<BlogArticle />} />
            <Route path="/area-do-cliente/" element={<AreaCliente />} />

            {/* Modalidades — geradas a partir de MODALIDADES: acrescentar uma
                modalidade em src/data/content.ts ja cria a rota, sem mexer aqui. */}
            {MODALIDADES.map(m => (
              <Route key={m.slug} path={m.slug} element={<Modalidade />} />
            ))}
            {/* Compatibilidade: URLs sem barra final (links antigos e Google) */}
            {MODALIDADES.map(m => (
              <Route key={`${m.slug}-sem-barra`} path={m.slug.replace(/\/$/, '')}
                element={<Navigate to={m.slug} replace />} />
            ))}

            {/* Catch-all: rotas inexistentes → home */}
            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </HelmetProvider>
  )
}

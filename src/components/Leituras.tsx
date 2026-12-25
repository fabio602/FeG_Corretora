import { LEITURAS } from '../data/leituras'

// Artigos do blog ligados a cada modalidade. O blog é HTML estático (fora do React),
// por isso <a href> e não <Link>.
export default function Leituras({ slug }: { slug: string }) {
  const artigos = LEITURAS[slug]
  if (!artigos) return null
  return (
    <section className="py-14 bg-fg-bg" aria-labelledby="leituras-titulo">
      <div className="container">
        <h2 id="leituras-titulo" className="fg-h2 text-fg-navy mb-8">Para entender melhor</h2>
        <ul className={`grid gap-4 md:grid-cols-2 ${artigos.length === 3 ? 'lg:grid-cols-3' : ''}`}>
          {artigos.map(a => (
            <li key={a.slug}>
              <a href={`/blog/${a.slug}/`}
                className="group flex h-full items-center justify-between gap-5 bg-white rounded-2xl p-6 text-fg-navy transition-colors hover:bg-fg-navy hover:text-white">
                <span className="font-semibold leading-snug">{a.titulo}</span>
                <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="shrink-0 text-fg-bronze group-hover:text-white" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

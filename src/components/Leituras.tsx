import { LEITURAS } from '../data/leituras'
import { Seta } from './Cta'

// Artigos do blog ligados a cada modalidade. O blog é HTML estático (fora do React),
// por isso <a href> e não <Link>.
export default function Leituras({ slug }: { slug: string }) {
  const artigos = LEITURAS[slug]
  if (!artigos) return null
  return (
    <section className="m-sec" aria-labelledby="leituras-titulo">
      <h2 id="leituras-titulo" className="m-h2 m-h2--menor">Para entender melhor</h2>
      <ul className="m-ler">
        {artigos.map(a => (
          <li key={a.slug}><a href={`/blog/${a.slug}/`}><span>{a.titulo}</span><Seta tam={26} /></a></li>
        ))}
      </ul>
    </section>
  )
}

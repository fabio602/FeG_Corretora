// Perguntas e respostas. O build (build-legacy.mjs) lê este HTML para montar o FAQPage
// que o Google recebe: se mudar a marcação daqui, ajuste RE_PERGUNTA lá.
export type Pergunta = { q: string; a: string }

export default function Perguntas({ itens, titulo: T = 'h3' }: { itens: readonly Pergunta[]; titulo?: 'h2' | 'h3' }) {
  return (
    <div className="m-dvs">
      {itens.map(p => (
        <details key={p.q} className="m-dv">
          <summary><T>{p.q}</T><i aria-hidden="true" /></summary>
          <p>{p.a}</p>
        </details>
      ))}
    </div>
  )
}

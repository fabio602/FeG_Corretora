// Guia educativo das páginas de modalidade. Só aparece quando a modalidade define `guia`.
export type GuiaModalidade = {
  sobretitulo: string
  titulo: string
  intro: string
  blocos: { titulo: string; texto: string }[]
  exemplo?: { titulo: string; texto: string }
  nota?: string
}

export default function Guia({ guia }: { guia: GuiaModalidade }) {
  return (
    <section id="guia" className="py-14 bg-white">
      <div className="container">
        <p className="text-xs font-semibold text-fg-bronze uppercase tracking-wide mb-2">{guia.sobretitulo}</p>
        <h2 className="fg-h2 text-fg-navy mb-3">{guia.titulo}</h2>
        <p className="text-base text-gray-700 leading-relaxed mb-8 max-w-2xl">{guia.intro}</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {guia.blocos.map(b => (
            <div key={b.titulo} className="bg-fg-bg rounded-2xl p-6">
              <h3 className="font-bold text-fg-navy text-lg mb-2">{b.titulo}</h3>
              <p className="text-sm text-gray-700 leading-relaxed">{b.texto}</p>
            </div>
          ))}
        </div>
        {guia.exemplo && (
          <div className="mt-6 bg-fg-bg rounded-xl p-5">
            <h3 className="font-bold text-fg-navy mb-2">{guia.exemplo.titulo}</h3>
            <p className="text-sm text-gray-700 leading-relaxed">{guia.exemplo.texto}</p>
          </div>
        )}
        {guia.nota && <p className="text-xs text-gray-500 mt-4">{guia.nota}</p>}
      </div>
    </section>
  )
}

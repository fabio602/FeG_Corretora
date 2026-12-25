// Guia educativo das páginas de modalidade. Só aparece quando a modalidade define `guia`.
import Blocos from './Blocos'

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
    <section id="guia" className="m-sec">
      <h2 className="m-h2">{guia.titulo}</h2>
      <p className="m-intro">{guia.intro}</p>
      <Blocos itens={guia.blocos} />
      {guia.exemplo && (
        <div className="m-exemplo">
          <h3>{guia.exemplo.titulo}</h3>
          <p>{guia.exemplo.texto}</p>
        </div>
      )}
      {guia.nota && <p className="m-nota">{guia.nota}</p>}
    </section>
  )
}

// Blocos curtos de título e texto, em colunas com um fio em cima.
export default function Blocos({ itens }: { itens: readonly { titulo: string; texto: string }[] }) {
  return (
    <div className="m-blocos">
      {itens.map(b => (
        <div key={b.titulo}>
          <h3>{b.titulo}</h3>
          <p>{b.texto}</p>
        </div>
      ))}
    </div>
  )
}

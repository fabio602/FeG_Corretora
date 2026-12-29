import { Helmet } from 'react-helmet-async'
import { FAQ as FAQS } from '../data/content'
import Perguntas from '../components/Perguntas'

export default function FAQPage() {
  return (
    <>
      <Helmet>
        <title>Perguntas Frequentes sobre Seguro Garantia | F&G Corretora</title>
        <meta name="description" content="Tire todas as suas dúvidas sobre Seguro Garantia: o que é, como funciona, custo, prazo de emissão e modalidades. F&G Corretora." />
        <link rel="canonical" href="https://fegsegurogarantia.com.br/perguntas-frequentes/" />
      </Helmet>
      <section className="m-sec m-cinza m-pagina">
        <h1 className="m-h2 m-h1">Perguntas Frequentes</h1>
        <p className="m-intro">Tudo sobre Seguro Garantia em um só lugar.</p>
        <Perguntas itens={FAQS} titulo="h2" />
      </section>
    </>
  )
}

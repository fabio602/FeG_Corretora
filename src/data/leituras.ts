// Artigos do blog que aparecem no fim de cada página de modalidade.
// O slug precisa existir em content/blog/ (o build confere e para se não existir).
type Leitura = { slug: string; titulo: string }

const COMPARATIVO: Leitura = { slug: 'seguro-garantia-vs-caucao-fianca', titulo: 'Seguro Garantia, caução ou fiança bancária: qual escolher?' }

export const LEITURAS: Record<string, Leitura[]> = {
  '/seguro-garantia-licitante/': [
    { slug: 'garantia-de-proposta-lei-14133', titulo: 'Garantia de proposta na Lei 14.133: quando o edital pode exigir e como calcular' },
    { slug: 'garantia-de-proposta-pregao-eletronico-quando-entregar-apolice', titulo: 'Licitação eletrônica: a apólice tem que estar pronta antes da disputa?' },
    { slug: 'como-consultar-apolice-seguro-garantia-susep', titulo: 'Como consultar uma apólice de Seguro Garantia na SUSEP' },
  ],
  '/seguro-garantia-execucao-contrato/': [
    { slug: 'garantia-de-execucao-contrato-lei-14133', titulo: 'Garantia de execução na Lei 14.133: é 5%, 10% ou 30%?' },
    { slug: 'prazo-entregar-seguro-garantia-contrato-apos-vencer-licitacao', titulo: 'Venceu a licitação: em quanto tempo entregar a apólice do contrato?' },
    { slug: 'aditivo-de-contrato-endosso-seguro-garantia', titulo: 'Aditivo assinado: quando a apólice precisa de endosso' },
    { slug: 'seguro-garantia-contratos-privados', titulo: 'Seguro Garantia em contratos privados: obras, fornecimento e serviços' },
  ],
  '/seguro-garantia-judicial/': [
    { slug: 'seguro-garantia-judicial', titulo: 'Seguro Garantia Judicial: como funciona e quando usar' },
    { slug: 'liminar-caucao-seguro-garantia-judicial-tutela-urgencia', titulo: 'Liminar concedida com caução: como resolver sem travar o caixa' },
    COMPARATIVO,
  ],
  '/seguro-garantia-judicial-trabalhista/': [
    { slug: 'seguro-garantia-deposito-recursal', titulo: 'Seguro Garantia para depósito recursal: como funciona' },
    { slug: 'seguro-garantia-judicial-trabalhista', titulo: 'Como funciona o Seguro Garantia Judicial Trabalhista' },
    { slug: 'trocar-deposito-recursal-ja-pago-por-seguro-garantia', titulo: 'Já paguei o depósito recursal: ainda posso trocar por seguro garantia?' },
  ],
  '/seguro-garantia-locaticia/': [
    { slug: 'seguro-fianca-locaticia-lei-inquilinato', titulo: 'Seguro fiança locatícia: alugar sem fiador e sem imobilizar caução' },
    { slug: 'seguro-garantia-negado-limite-de-credito', titulo: 'O que a seguradora analisa antes de aprovar a sua empresa' },
  ],
  '/seguro-garantia-adicional/': [
    { slug: 'garantia-adicional-lei-14133', titulo: 'Garantia adicional na Lei 14.133: quando é exigida e como calcular' },
    { slug: 'garantia-de-execucao-contrato-lei-14133', titulo: 'Garantia de execução na Lei 14.133: é 5%, 10% ou 30%?' },
    { slug: 'seguro-garantia-negado-limite-de-credito', titulo: 'Seguro Garantia negado ou com limite baixo: o que a seguradora analisa' },
  ],
  '/seguro-garantia-energia/': [
    { slug: 'seguro-garantia-compra-e-venda-de-energia', titulo: 'Seguro Garantia Compra e Venda de Energia: guia do mercado livre' },
    COMPARATIVO,
  ],
  '/seguro-garantia-loteamento/': [
    COMPARATIVO,
    { slug: 'seguro-garantia-negado-limite-de-credito', titulo: 'O que a seguradora analisa antes de aprovar a sua empresa' },
  ],
  '/seguro-garantia-adiantamento-pagamento/': [
    { slug: 'seguro-garantia-adiantamento-de-pagamento', titulo: 'Precisa receber adiantado para começar o contrato? Use o Seguro Garantia' },
    { slug: 'seguro-garantia-contratos-privados', titulo: 'Seguro Garantia em contratos privados: obras, fornecimento e serviços' },
  ],
  '/seguro-garantia-trabalhista-previdenciario/': [
    { slug: 'cobertura-trabalhista-previdenciaria-seguro-garantia', titulo: 'Mão de obra dedicada: a cobertura trabalhista que vem junto com a garantia' },
    { slug: 'garantia-de-execucao-contrato-lei-14133', titulo: 'Garantia de execução na Lei 14.133: é 5%, 10% ou 30%?' },
  ],
}

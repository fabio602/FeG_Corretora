// Identidade unica da F&G nos dados estruturados (JSON-LD).
// Toda pagina aponta para a mesma entidade pelo @id, com o mesmo nome comercial,
// a razao social, o CNPJ e o registro SUSEP. Isso separa a F&G de empresas
// homonimas para buscadores e assistentes de IA.
// Sem endereco de rua, CEP, geo nem horario: o atendimento e online
// (so a cidade-base Boituva/SP e areaServed Brasil).
// sameAs: so perfis reais e confirmados da empresa.

export const SITE = 'https://fegsegurogarantia.com.br'
export const ORG_ID = `${SITE}/#corretora`

const CNPJ = '56.123.874/0001-90'
const SUSEP = '242160653'
const LOGO = `${SITE}/logo-shield.png`

// Perfil profissional do Fabio, o mesmo link do rodape do site. E da pessoa, nao da
// empresa: por isso fica em founder/author, e nao no sameAs da corretora.
export const LINKEDIN_FABIO = 'https://www.linkedin.com/in/fabio-lima-30161327/'

// Referencia curta, usada como provider/publisher nas demais paginas.
export const ORG_REF = {
  '@type': 'InsuranceAgency',
  '@id': ORG_ID,
  'name': 'F&G Seguro Garantia',
  'legalName': 'F&G Corretora de Seguros',
  'taxID': CNPJ,
  'url': `${SITE}/`,
  'logo': { '@type': 'ImageObject', 'url': LOGO }
}

// Ficha completa, publicada na home.
export const ORG_FULL = {
  '@context': 'https://schema.org',
  '@type': 'InsuranceAgency',
  '@id': ORG_ID,
  'name': 'F&G Seguro Garantia',
  'legalName': 'F&G Corretora de Seguros',
  'alternateName': 'F&G Corretora de Seguros',
  'taxID': CNPJ,
  'identifier': [
    { '@type': 'PropertyValue', 'propertyID': 'CNPJ', 'value': CNPJ },
    { '@type': 'PropertyValue', 'propertyID': 'Registro SUSEP', 'value': SUSEP }
  ],
  'description': 'Corretora especializada em Seguro Garantia para licitações, execução de contratos e processos judiciais. Emissão em até 2 horas. Atendemos todo o Brasil.',
  'url': `${SITE}/`,
  'logo': LOGO,
  'image': `${SITE}/og/capa/home.jpg`,
  'telephone': '+55-15-99861-8659',
  'email': 'fabio@fegsegurogarantia.com.br',
  'address': { '@type': 'PostalAddress', 'addressLocality': 'Boituva', 'addressRegion': 'SP', 'addressCountry': 'BR' },
  'areaServed': { '@type': 'Country', 'name': 'Brasil' },
  'contactPoint': {
    '@type': 'ContactPoint',
    'telephone': '+55-15-99861-8659',
    'contactType': 'customer service',
    'areaServed': 'BR',
    'availableLanguage': 'pt-BR'
  },
  'knowsAbout': [
    'Seguro Garantia',
    'Seguro Garantia Licitante',
    'Seguro Garantia de Execução de Contrato',
    'Seguro Garantia Judicial',
    'Lei 14.133/2021'
  ],
  'founder': { '@type': 'Person', 'name': 'Fábio Lima', 'sameAs': [LINKEDIN_FABIO] },
  'sameAs': ['https://www.instagram.com/fgsegurogarantia']
}

export const WEBSITE = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE}/#site`,
  'name': 'F&G Seguro Garantia',
  'url': `${SITE}/`,
  'inLanguage': 'pt-BR',
  'publisher': { '@id': ORG_ID }
}

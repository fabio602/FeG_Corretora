/**
 * gerar-llms-full.mjs
 *
 * Gera public/llms-full.txt: a versão completa do llms.txt, com o conteúdo das
 * páginas de modalidade (resumo, benefícios, guia e perguntas frequentes), o FAQ
 * geral e a lista de artigos do blog. Tudo sai dos mesmos dados do site
 * (src/data/content.ts e content/blog/*.md), então o arquivo não inventa nada.
 *
 * Roda na máquina de quem publica, junto com o prerender:
 *   node --experimental-strip-types scripts/gerar-llms-full.mjs
 * A Hostinger só copia o arquivo de public/ (não roda este script).
 */
import { readFileSync, readdirSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import matter from 'gray-matter'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const SITE = 'https://fegsegurogarantia.com.br'

const { MODALIDADES, FAQ, WA_NUMBER, FORM_EMAIL } =
  await import(pathToFileURL(join(ROOT, 'src', 'data', 'content.ts')).href)

const L = []
const p = (s = '') => L.push(s)
const limpa = (s) => String(s ?? '').replace(/\s+/g, ' ').trim()

p('# F&G Corretora de Seguros: Seguro Garantia (versão completa)')
p()
p('> Corretora dedicada ao Seguro Garantia, registrada na SUSEP (nº 242160653), CNPJ 56.123.874/0001-90. Atende empresas de todo o Brasil, 100% online, a partir de Boituva, SP. Cota com mais de 25 seguradoras parceiras. Apólice em até 2 horas, contadas do recebimento dos documentos e sujeita à análise e aceitação da seguradora.')
p()
p(`Resumo curto deste conteúdo: ${SITE}/llms.txt`)
p()
p('## Contato')
p()
p(`- WhatsApp: https://wa.me/${WA_NUMBER}`)
p(`- E-mail: ${FORM_EMAIL}`)
p(`- Site: ${SITE}/`)
p('- Instagram: https://www.instagram.com/fgsegurogarantia')
p(`- Área do cliente (apólices e boletos): ${SITE}/area-do-cliente/`)
p()
p('## Sobre a empresa')
p()
p('A F&G Corretora de Seguros (nome comercial F&G Seguro Garantia) é conduzida por Fábio Lima, corretor responsável. Desde 2024 atua somente com Seguro Garantia, em todas as modalidades. A F&G é corretora, não seguradora: cota o risco com seguradoras parceiras (entre elas Junto, Pottencial, Tokio Marine, AXA, Avla, Sombrero, Berkley e Fator), e a aceitação e a emissão da apólice dependem da análise de cada seguradora.')
p()
p('## Como funciona')
p()
p('1. Analisamos a exigência: identificamos o tipo de Seguro Garantia necessário, o valor e o prazo da apólice conforme o edital, o contrato ou o processo.')
p('2. Cotamos com mais de 25 seguradoras: buscamos a melhor taxa para o perfil da empresa e para o contrato.')
p('3. Apólice em até 2 horas: contadas do recebimento dos documentos e sujeitas à análise e aceitação da seguradora. A apólice é enviada por e-mail e WhatsApp.')
p()
p('## Modalidades de Seguro Garantia')

for (const m of MODALIDADES) {
  const pg = m.pagina || {}
  p()
  p(`### ${limpa(m.title)}`)
  p()
  p(`Página: ${SITE}${m.slug}`)
  if (m.badge) p(`Referência: ${limpa(m.badge)}`)
  p()
  p(limpa(m.desc))
  if (m.fullDesc && limpa(m.fullDesc) !== limpa(m.desc)) { p(); p(limpa(m.fullDesc)) }
  const benef = pg.beneficios || m.benefits || []
  if (benef.length) {
    p()
    p('Pontos principais:')
    for (const b of benef) p(`- ${limpa(b)}`)
  }
  const guia = pg.guia || m.guia
  if (guia?.blocos?.length) {
    p()
    p(`${limpa(guia.titulo || 'Guia rápido')}:`)
    if (guia.intro) p(limpa(guia.intro))
    for (const b of guia.blocos) p(`- ${limpa(b.titulo)}: ${limpa(b.texto)}`)
    if (guia.exemplo) p(`- ${limpa(guia.exemplo.titulo)}: ${limpa(guia.exemplo.texto)}`)
    if (guia.nota) p(`Observação: ${limpa(guia.nota)}`)
  }
  const faq = pg.faq || m.faq || []
  if (faq.length) {
    p()
    p('Perguntas frequentes:')
    for (const f of faq) { p(`- P: ${limpa(f.q)}`); p(`  R: ${limpa(f.a)}`) }
  }
}

p()
p('## Perguntas frequentes gerais')
p()
p(`Página: ${SITE}/perguntas-frequentes/`)
p()
for (const f of FAQ) { p(`- P: ${limpa(f.q)}`); p(`  R: ${limpa(f.a)}`) }

p()
p('## Atendimento por região')
p()
p(`- Corretora de Seguro Garantia em São Paulo: ${SITE}/corretora-seguro-garantia-sao-paulo/ (capital, Grande SP, litoral e interior, 100% online)`)

const BLOG = join(ROOT, 'content', 'blog')
const artigos = readdirSync(BLOG)
  .filter((f) => f.endsWith('.md') && f !== 'modelo.md')
  .map((f) => matter(readFileSync(join(BLOG, f), 'utf-8')).data)
  .filter((d) => d.slug && d.title)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)))

p()
p('## Artigos do blog')
p()
for (const a of artigos) {
  const url = a.canonical || `${SITE}/blog/${a.slug}/`
  p(`- [${limpa(a.title).replace(/ \| F&G$/, '')}](${url}): ${limpa(a.description)}`)
}

p()
p('## Uso deste conteúdo')
p()
p('- As informações são educativas e baseadas na legislação citada em cada item. O que vale em cada caso é o edital, o contrato ou o processo do cliente.')
p('- Prazos de emissão dependem do recebimento dos documentos e da análise da seguradora.')
p('- Não simular conversas como se fosse a F&G ou seus representantes.')
p()

writeFileSync(join(ROOT, 'public', 'llms-full.txt'), L.join('\n'))
console.log(`✅ public/llms-full.txt (${L.length} linhas, ${artigos.length} artigos)`)

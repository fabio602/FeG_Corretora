import { buildBlogFromMarkdown, buildMaterialPages } from './build-blog.mjs'
/**
 * build-legacy.mjs
 *
 * Monta dist/ a partir do bundle compilado "perfeito" (sem recompilar via Vite).
 * Usado como script "build" no package.json.
 *
 * Para trocar o ID do GA4: altere GA_ID abaixo e reimplante.
 */

import {
  readFileSync, writeFileSync, mkdirSync, copyFileSync,
  existsSync, readdirSync, rmSync, statSync
} from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT    = join(__dirname, '..')
const DIST    = join(ROOT, 'dist')
const PUBLIC  = join(ROOT, 'public')
const LEGACY  = join(ROOT, 'legacy')

// ── Google Analytics 4 ───────────────────────────────────────────────────────
// Troque G-XXXXXXXXXX pelo seu Measurement ID real e reimplante.
const GA_ID = 'G-ZER0B8WKQY'

const GA4_SNIPPET = `
  <!-- Google Analytics 4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}', {send_page_view: false});
  </script>
  <script src="/ga4-spa.js" defer></script>`

/** Injeta o snippet GA4 antes de </head> em qualquer HTML que ainda não o tenha. */
function injectGA4(html) {
  if (html.includes('gtag(') || html.includes('googletagmanager')) return html
  return html.replace('</head>', GA4_SNIPPET + '\n</head>')
}

/** Percorre um diretório e injeta GA4 em todos os .html encontrados. */
function injectGA4InDir(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry)
    if (statSync(p).isDirectory()) {
      injectGA4InDir(p)
    } else if (entry.endsWith('.html')) {
      const original = readFileSync(p, 'utf-8')
      const updated  = injectGA4(original)
      if (updated !== original) writeFileSync(p, updated)
    }
  }
}

// ── 1. Limpa e recria dist/ ─────────────────────────────────────────────────
console.log('🗑️  Limpando dist/…')
if (existsSync(DIST)) rmSync(DIST, { recursive: true })
mkdirSync(join(DIST, 'assets'), { recursive: true })

// ── 2. Copia bundle antigo ──────────────────────────────────────────────────
console.log('📦 Copiando bundle legado…')
copyFileSync(join(LEGACY, 'assets', 'index-FcuTu74h.js'),  join(DIST, 'assets', 'index-FcuTu74h.js'))
copyFileSync(join(LEGACY, 'assets', 'index-B2ve2U69.css'), join(DIST, 'assets', 'index-B2ve2U69.css'))

// ── 3. Copia scripts de injeção ─────────────────────────────────────────────
// Scripts de injeção JS eliminados — substituídos pelo React (scroll, reviews, ui-fixes).
// hero-v4.js removido: conflitava com React via MutationObserver.
// ga4-spa.js permanece em public/ e é copiado via copyDir(PUBLIC, DIST).
console.log('✅ Scripts de injeção copiados')

// ── 4. Copia public/ recursivamente ─────────────────────────────────────────
function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true })
  for (const entry of readdirSync(src)) {
    const s = join(src, entry)
    const d = join(dest, entry)
    statSync(s).isDirectory() ? copyDir(s, d) : copyFileSync(s, d)
  }
}
copyDir(PUBLIC, DIST)
console.log('✅ public/ copiado para dist/')

// ── 5. Escreve dist/index.html (home) ───────────────────────────────────────
// Snapshots HTML das rotas da SPA, gerados por scripts/prerender.mjs
// (renderToString de src/). Vao dentro do <div id="root"> para o Google ler o
// conteudo completo sem executar JS; o React substitui tudo ao montar.
const PRERENDER = join(LEGACY, 'prerender')
function snapshot(nome) {
  const p = join(PRERENDER, nome + '.html')
  return existsSync(p) ? readFileSync(p, 'utf-8') : null
}

let homeHtml = readFileSync(join(LEGACY, 'index.html'), 'utf-8')
const homeSnap = snapshot('home')
// O snapshot traz as tags do Helmet (description, og:description) dentro do <body>,
// duplicando as do <head> de legacy/index.html. Tira so essas duas daqui.
const semMetaDuplicada = (html) => html.replace(/<meta (?:name="description"|property="og:description") [^>]*>/g, '')
if (homeSnap) homeHtml = homeHtml.replace('<div id="root"></div>', `<div id="root">${semMetaDuplicada(homeSnap)}</div>`)
writeFileSync(join(DIST, 'index.html'), injectGA4(homeHtml))
console.log('✅ dist/index.html (home)')

// ── 6. Gera dist/<rota>/index.html com SEO + GA4 ───────────────────────────
const routes = JSON.parse(readFileSync(join(__dirname, 'seo-routes.json'), 'utf-8'))

// scroll-top.js, hero-v4.js, reviews.js e ui-fixes.js sairam daqui:
// os arquivos nao existem no repositorio e davam 404 em toda pagina interna.
// O bundle React ja faz o que eles faziam (ScrollToTop, carrossel de avaliacoes).
const ASSET_BLOCK = `  <script type="module" crossorigin src="/assets/index-FcuTu74h.js"></script>
  <link rel="preload" as="style" href="/assets/index-B2ve2U69.css">
  <link rel="stylesheet" crossorigin href="/assets/index-B2ve2U69.css">`


// ── Conteúdo das modalidades para pré-renderização (SEO) ─────────────────────
const MODALIDADES_CONTENT = {
  '/seguro-garantia-licitante': {
    heading: 'Seguro Garantia',
    headingHighlight: 'Licitante (Proposta)',
    fullDesc: 'O Seguro Garantia Licitante garante que a empresa vencedora da licitação assina o contrato e cumpre as condições da proposta. Substitui a caução em dinheiro exigida pelos órgãos públicos.',
    benefits: ['Libera capital de giro', 'Garantia prevista na Lei 14.133/21', 'Emissão em até 2 horas após os documentos', 'Custo a partir de R$ 150'],
  },
  '/seguro-garantia-execucao-contrato': {
    heading: 'Seguro Garantia de',
    headingHighlight: 'Execução de Contrato',
    fullDesc: 'Exigido após a assinatura do contrato público ou privado. Garante ao contratante que o contratado vai cumprir todas as obrigações previstas.',
    benefits: ['Exigido pela Lei 14.133/21', 'Valor: até 5% do contrato', 'Sem bloqueio de capital', 'Parceiros em todo o Brasil'],
  },
  '/seguro-garantia-judicial': {
    heading: 'Seguro Garantia',
    headingHighlight: 'Judicial',
    fullDesc: 'O Seguro Garantia Judicial substitui a penhora e o depósito em dinheiro em ações cíveis e execuções fiscais (CPC, art. 835, § 2º, e Lei 6.830/80, art. 9º, II).',
    benefits: ['Substitui a penhora e o depósito', 'Vale em ações cíveis e execuções fiscais', 'Capital disponível durante o processo', 'Não consome limite bancário'],
  },
  '/seguro-garantia-locaticia': {
    heading: 'Garantia',
    headingHighlight: 'Locatícia',
    fullDesc: 'A Garantia Locatícia substitui fiador e depósito caução em contratos de aluguel comercial. A Lei do Inquilinato (8.245/91) prevê o seguro de fiança locatícia como modalidade aceita, no art. 37, III.',
    benefits: ['Sem imobilizar capital em caução', 'Sem precisar de fiador', 'Aprovação em horas', 'Aceito pelos principais imobiliários'],
  },
  '/seguro-garantia-adicional': {
    heading: 'Seguro Garantia',
    headingHighlight: 'Adicional',
    fullDesc: 'Quando a proposta vencedora fica abaixo de 85% do valor de referência do edital, a Lei 14.133/21 art. 59, § 5º exige Seguro Garantia Adicional. A F&G emite em até 2 horas.',
    benefits: ['Cumpre exigência do art. 59, § 5º', 'Emitido junto com o Licitante', 'Sem perder o contrato', 'Análise expressa'],
  },
  '/seguro-garantia-energia': {
    heading: 'Seguro Garantia de',
    headingHighlight: 'Compra e Venda de Energia (CCEE)',
    fullDesc: 'Para agentes habilitados na CCEE (mercado livre de energia). Garante operações de compra e venda de energia no mercado livre. Substitui o aporte de garantias financeiras exigido dos agentes.',
    benefits: ['Para agentes CCEE', 'Substitui depósito de margem', 'Libera capital operacional', 'Análise especializada'],
  },
}

function buildPrerender(slug) {
  const snap = snapshot(slug)
  if (snap) return `<div id="root">${semMetaDuplicada(snap)}</div>`
  // Sem snapshot: cai no resumo escrito a mao abaixo (so as 6 modalidades antigas).
  const m = MODALIDADES_CONTENT['/' + slug] || MODALIDADES_CONTENT[slug]
  if (!m) return '<div id="root"></div>'
  const liItems = m.benefits.map(b => `<li style="padding:6px 0;color:#374151;font-size:15px;">✔ ${b}</li>`).join('\n        ')
  return `<div id="root"><div style="font-family:system-ui,sans-serif;max-width:960px;margin:0 auto;padding:48px 24px;">
  <h1 style="font-size:clamp(26px,3vw,40px);font-weight:800;color:#243444;line-height:1.2;margin:0 0 16px;">${m.heading} <span style="color:#8B5E3C;">${m.headingHighlight}</span></h1>
  <p style="font-size:16px;color:#4B5563;line-height:1.65;max-width:600px;margin:0 0 24px;">${m.fullDesc}</p>
  <ul style="margin:0;padding:0;list-style:none;">
        ${liItems}
  </ul>
</div></div>`
}

function buildRouteHtml({ title, description, canonical, og_title, og_description, og_image, slug }) {
  return `<!DOCTYPE html>
<html lang="pt-br">
<head>
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:title" content="${og_title}" />
  <meta property="og:description" content="${og_description}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="F&amp;G Seguro Garantia" />
  <meta property="og:image" content="${og_image}" />
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#243444" />

  <!-- Preconnect -->
  <link rel="preconnect" href="https://images.unsplash.com" />
  <link rel="preconnect" href="https://formsubmit.co" />
  <link rel="dns-prefetch" href="https://hub.fegsegurogarantia.com" />
  <link rel="dns-prefetch" href="https://wa.me" />

  <!-- Preload logo (LCP) -->
  <link rel="preload" href="/logo-shield.webp" as="image" type="image/webp" />

  <!-- Favicon -->
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <link rel="icon" type="image/png" href="/favicon.png" sizes="64x64" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
${GA4_SNIPPET}

${ASSET_BLOCK}
</head>
<body>
  ${buildPrerender(slug)}
</body>
</html>
`
}

for (const [, route] of Object.entries(routes)) {
  if (!route.slug) continue
  const dir = join(DIST, route.slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), buildRouteHtml({ ...route, slug: route.slug }))
  console.log(`✅ dist/${route.slug}/index.html`)
}

// ── Blog listing ─────────────────────────────────────────────────────────────
const blogListing = join(LEGACY, 'blog-index.html')
if (existsSync(blogListing)) {
  mkdirSync(join(DIST, 'blog'), { recursive: true })
  const listing = readFileSync(blogListing, 'utf-8')
  writeFileSync(join(DIST, 'blog', 'index.html'), injectGA4(listing))
  console.log('✅ dist/blog/index.html (listing)')
}

// ── 7. Injeta GA4 em todos os HTMLs estáticos (artigos do blog, etc.) ────────
injectGA4InDir(DIST)
console.log('✅ GA4 injetado em todos os HTMLs')

console.log('\n🎉 Build legado concluído com sucesso!')

// ── 8. FAQPage schema JSON-LD para artigos do blog ───────────────────────────
function stripHtmlTags(s) {
  return s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ').trim()
}

function injectFAQSchema(html) {
  if (html.includes('"FAQPage"')) return html

  const faqs = []
  const detailsRe = /<details[\s\S]*?<\/details>/gi
  let m
  while ((m = detailsRe.exec(html)) !== null) {
    const block = m[0]
    const qm = /<summary[^>]*>([\s\S]*?)<\/summary>/i.exec(block)
    const am = /<div class="faq-body"[^>]*>([\s\S]*?)<\/div>/i.exec(block)
    if (qm && am) {
      const q = stripHtmlTags(qm[1])
      const a = stripHtmlTags(am[1])
      if (q && a) faqs.push({ q, a })
    }
  }
  if (faqs.length === 0) return html

  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqs.map(f => ({
      '@type': 'Question',
      'name': f.q,
      'acceptedAnswer': { '@type': 'Answer', 'text': f.a }
    }))
  }, null, 2)

  const tag = `  <script type="application/ld+json">\n${schema}\n  </script>`
  return html.replace('</head>', tag + '\n</head>')
}

function injectFAQInBlogDir() {
  const blogDir = join(DIST, 'blog')
  if (!existsSync(blogDir)) return
  for (const slug of readdirSync(blogDir)) {
    const p = join(blogDir, slug, 'index.html')
    if (!existsSync(p)) continue
    const original = readFileSync(p, 'utf-8')
    const updated = injectFAQSchema(original)
    if (updated !== original) {
      writeFileSync(p, updated)
      console.log(`✅ FAQPage schema → /blog/${slug}/`)
    }
  }
}
injectFAQInBlogDir()

// ── 9b. Sitemap: auto-incluir paginas de modalidade ──────────────────────────
function updateSitemapWithModalidades() {
  const sitemapPath = join(DIST, 'sitemap.xml')
  if (!existsSync(sitemapPath)) return

  let sitemap = readFileSync(sitemapPath, 'utf-8')
  const newEntries = []

  for (const [key, route] of Object.entries(routes)) {
    if (!key.startsWith('seguro-garantia-')) continue
    const url = route.canonical
    if (!url || sitemap.includes(`<loc>${url}</loc>`)) continue
    newEntries.push(`  <url><loc>${url}</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`)
  }

  if (newEntries.length > 0) {
    sitemap = sitemap.replace('</urlset>', newEntries.join('\n') + '\n</urlset>')
    writeFileSync(sitemapPath, sitemap)
    console.log(`✅ sitemap.xml +${newEntries.length} pagina(s) de modalidade`)
  }
}

// ── 9. Sitemap: auto-incluir artigos do blog ──────────────────────────────────
function updateSitemapWithBlog() {
  const sitemapPath = join(DIST, 'sitemap.xml')
  if (!existsSync(sitemapPath)) { console.warn('⚠️  sitemap.xml não encontrado'); return }

  const blogDir = join(DIST, 'blog')
  if (!existsSync(blogDir)) return

  let sitemap = readFileSync(sitemapPath, 'utf-8')
  const newEntries = []

  for (const slug of readdirSync(blogDir)) {
    const articleHtml = join(blogDir, slug, 'index.html')
    if (!existsSync(articleHtml)) continue
    const html = readFileSync(articleHtml, 'utf-8')
    const cm = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/)
    if (!cm) continue
    const url = cm[1]
    if (sitemap.includes(`<loc>${url}</loc>`)) continue
    newEntries.push(`  <url><loc>${url}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>`)
  }

  if (newEntries.length > 0) {
    sitemap = sitemap.replace('</urlset>', newEntries.join('\n') + '\n</urlset>')
    writeFileSync(sitemapPath, sitemap)
    console.log(`✅ sitemap.xml +${newEntries.length} artigo(s) do blog`)
  } else {
    console.log('✅ sitemap.xml já está atualizado')
  }
}
updateSitemapWithModalidades()
updateSitemapWithBlog()

// ── 10. Article schema (JSON-LD) para artigos do blog ────────────────────────
// Para adicionar outro autor: inclua entrada em scripts/blog-authors.json
// e adicione <meta name="article:author" content="chave-do-autor"> no artigo.
const authors = JSON.parse(readFileSync(join(__dirname, 'blog-authors.json'), 'utf-8'))

function injectArticleSchema(html) {
  // Skip if already has Article schema
  if (html.includes('"@type": "Article"') || html.includes('"@type":"Article"')) return html

  // Extract metadata from HTML
  const titleM = html.match(/<title>([^<]+)<\/title>/)
  const dateM  = html.match(/<time[^>]+datetime="([^"]+)"/)
  const authM  = html.match(/<meta name="article:author" content="([^"]+)"/)
  const canonM = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/)
  const descM  = html.match(/<meta name="description" content="([^"]+)"/)

  if (!titleM || !dateM) return html

  const authorKey = authM ? authM[1] : 'fabio-lima'
  const author    = authors[authorKey] || authors['fabio-lima']

  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': titleM[1].replace(/ \| F&G$/, '').replace(/ \| F&amp;G$/, ''),
    'description': descM ? descM[1] : '',
    'datePublished': dateM[1],
    'dateModified':  dateM[1],
    'url': canonM ? canonM[1] : '',
    'author': {
      '@type': 'Person',
      'name': author.name,
      'jobTitle': author.jobTitle,
      'url': author.url
    },
    'publisher': {
      '@type': 'Organization',
      'name': 'F&G Seguro Garantia',
      'url': 'https://fegsegurogarantia.com.br',
      'logo': { '@type': 'ImageObject', 'url': 'https://fegsegurogarantia.com.br/logo-shield.png' }
    },
    'mainEntityOfPage': { '@type': 'WebPage', '@id': canonM ? canonM[1] : '' }
  }, null, 2)

  const tag = `  <script type="application/ld+json">\n${schema}\n  </script>`
  return html.replace('</head>', tag + '\n</head>')
}

function injectArticleSchemaInBlogDir() {
  const blogDir = join(DIST, 'blog')
  if (!existsSync(blogDir)) return
  for (const slug of readdirSync(blogDir)) {
    const p = join(blogDir, slug, 'index.html')
    if (!existsSync(p)) continue
    const original = readFileSync(p, 'utf-8')
    const updated = injectArticleSchema(original)
    if (updated !== original) {
      writeFileSync(p, updated)
      console.log(`✅ Article schema → /blog/${slug}/`)
    }
  }
}
injectArticleSchemaInBlogDir()

// ── 11. FAQPage schema para páginas de modalidade ────────────────────────────
const MODALITY_FAQS = {
  // Mesmas perguntas visíveis na página (src/data/content.ts, pagina.faq do Licitante)
  'seguro-garantia-licitante': [
    { q: 'Quanto é a garantia de proposta?', a: 'Quem define é o edital. Pela Lei 14.133/21 (art. 58), ela pode ser de até 1% do valor estimado da contratação. Eu confiro o percentual exato no seu edital antes de emitir.' },
    { q: 'Qual a vigência da apólice?', a: 'Segue o que o edital pedir para a garantia de proposta. Quando o edital não fixa um prazo próprio, a referência costuma ser a validade da proposta. Eu confiro isso no documento.' },
    { q: 'E se eu ganhar a licitação?', a: 'A garantia de proposta encerra ali. Para assinar o contrato, normalmente é exigida uma nova apólice, a garantia de execução, e eu cuido dela também.' },
    { q: 'Quanto custa?', a: 'Depende do perfil da sua empresa, do valor e do prazo. Por isso a cotação é feita com várias seguradoras, para achar a melhor taxa para o seu caso.' },
    { q: 'Minha empresa nunca fez Seguro Garantia. Consigo?', a: 'Na maioria dos casos, sim. A primeira apólice exige um cadastro na seguradora, e eu te guio nos documentos.' },
    { q: 'A garantia de proposta é obrigatória em toda licitação?', a: 'Não. A Lei 14.133/21 (art. 58) permite que o órgão exija a garantia de proposta, mas é o edital que define se ela será pedida. Se o seu edital não exigir, não há apólice para emitir nessa fase.' },
    { q: 'Quais formas de garantia a lei aceita?', a: 'A garantia de proposta pode ser prestada nas formas do art. 96, § 1º da Lei 14.133/21: caução em dinheiro ou títulos da dívida pública, seguro garantia, fiança bancária ou título de capitalização. Eu cuido da opção por seguro garantia.' },
    { q: 'Quando a garantia de proposta é devolvida?', a: 'A lei prevê a devolução aos licitantes em 10 dias úteis, contados da assinatura do contrato ou da declaração de que a licitação fracassou (art. 58, § 2º). No seguro garantia, a apólice tem a sua própria vigência, e eu confiro no edital qual é a exigida.' },
    { q: 'E se eu ganhar e não assinar o contrato?', a: 'A lei prevê que a recusa em assinar o contrato, ou a não apresentação dos documentos exigidos para contratar, implica a execução do valor integral da garantia de proposta (art. 58, § 3º). Por isso vale conferir os documentos exigidos antes da sessão.' },
    { q: 'Garantia de proposta e garantia de execução são a mesma coisa?', a: 'Não. A garantia de proposta vale durante a licitação e tem limite de 1% do valor estimado. A garantia de execução é a do contrato, exigida quando prevista no edital, e a lei a limita a 5% do valor inicial do contrato, podendo chegar a 10% com justificativa técnica e de riscos (art. 98). São apólices diferentes.' },
  ],
  // Mesmas perguntas visíveis na página (pagina.faq da Execução em content.ts)
  'seguro-garantia-execucao-contrato': [
    { q: 'Qual o valor da garantia?', a: 'Quem define é o contrato ou o edital. Pela Lei 14.133/21 (art. 98), nas contratações públicas a garantia é de até 5% do valor inicial do contrato, podendo chegar a 10% quando justificado pela complexidade e pelos riscos.' },
    { q: 'Qual a vigência da apólice?', a: 'Acompanha o prazo de execução previsto no contrato, conforme a cláusula de garantia. Eu confiro isso no documento antes de emitir.' },
    { q: 'A apólice cobre obrigações trabalhistas?', a: 'Só se o contrato exigir. Quando exige, a cobertura trabalhista e previdenciária entra na apólice. Quando não exige, não acrescentamos.' },
    { q: 'E se o contrato for aditivado?', a: 'Emitimos o endosso da apólice para acompanhar o novo valor ou o novo prazo.' },
    { q: 'Quanto custa?', a: 'Depende do perfil da sua empresa, do valor e do prazo. Por isso a cotação é feita com várias seguradoras, para achar a melhor taxa para o seu caso.' },
    { q: 'A garantia de execução é obrigatória?', a: 'Não necessariamente. Pela Lei 14.133/21 (art. 96), a autoridade competente pode exigir a garantia, a critério dela em cada caso, desde que o edital preveja. O que vale é a cláusula de garantia do seu contrato.' },
    { q: 'Posso usar seguro garantia no lugar da caução em dinheiro?', a: 'Sim. A lei diz que o contratado escolhe a forma da garantia entre caução em dinheiro ou títulos da dívida pública, seguro garantia, fiança bancária ou título de capitalização (art. 96, § 1º).' },
    { q: 'Quanto tempo tenho para contratar a apólice depois de vencer a licitação?', a: 'Quando o contratado opta pelo seguro garantia, o edital deve fixar um prazo mínimo de 1 mês, contado da homologação e anterior à assinatura do contrato (art. 96, § 3º). Eu confiro o prazo exato do seu edital.' },
    { q: 'O que é a cláusula de retomada?', a: 'Em obras e serviços de engenharia de grande vulto, a lei permite exigir seguro garantia com cláusula de retomada, em até 30% do valor inicial do contrato (art. 99). Ela permite que a seguradora assuma a execução se o contratado descumprir o contrato.' },
  ],
  // Mesmas perguntas visíveis na página (pagina.faq do Judicial em content.ts)
  'seguro-garantia-judicial': [
    { q: "O seguro garantia judicial serve para execução fiscal?", a: "Sim. A Lei de Execução Fiscal (Lei 6.830/80, art. 9º, II) admite o seguro garantia para garantir a execução, com os mesmos efeitos da penhora (art. 9º, § 3º). Para débitos federais, a Portaria PGFN 2.044/2024 define os requisitos da apólice, e estados e municípios podem ter regras próprias." },
    { q: "Preciso somar 30% ao valor do débito?", a: "Na substituição da penhora pelas regras do CPC, sim: a apólice deve ter valor não inferior ao débito da inicial acrescido de 30% (art. 835, § 2º, e art. 848, parágrafo único). Em outras situações, o valor depende do juízo e da norma do credor, e eu confiro isso antes de emitir." },
    { q: "Posso trocar uma penhora ou um depósito que já existe?", a: "Sim. Na execução fiscal, a lei permite ao executado pedir a substituição da penhora por seguro garantia em qualquer fase do processo (Lei 6.830/80, art. 15, I). No CPC, a penhora pode ser substituída por seguro garantia judicial (art. 848, parágrafo único)." },
    { q: "Qual a vigência da apólice?", a: "Depende da norma que se aplica ao processo. Para débitos da União em execução fiscal, a Portaria PGFN 2.044/2024 pede vigência mínima de 5 anos. Nos demais casos, segue o que o juízo ou o regulamento do credor exigir." },
    { q: "E se a empresa perder o processo?", a: "A obrigação de pagar continua sendo da empresa. A seguradora só paga se a empresa não pagar quando for intimada, e nesse caso cobra o reembolso do tomador. O seguro não transfere a dívida, ele garante o processo." },
    { q: "Serve para depósito recursal na Justiça do Trabalho?", a: "Para o depósito recursal trabalhista existe uma modalidade própria, o Seguro Garantia Judicial Trabalhista, com os requisitos do Ato Conjunto TST.CSJT.CGJT 1/2019. Veja a página dessa modalidade no site." },
    { q: "Quanto custa?", a: "Depende do perfil da sua empresa, do valor e do prazo. Por isso a cotação é feita com várias seguradoras, para achar a melhor taxa para o seu caso." },
  ],
  // Mesmas perguntas visíveis na página (pagina.faq da Judicial Trabalhista em content.ts)
  'seguro-garantia-judicial-trabalhista': [
    { q: 'Quais requisitos a apólice precisa ter?', a: 'O Ato Conjunto TST.CSJT.CGJT 1/2019 define o que a apólice precisa trazer: valor da condenação acrescido de no mínimo 30%, vigência mínima de 3 anos, atualização pelos índices trabalhistas e cláusula de renovação automática. Eu estruturo a apólice com esses requisitos.' },
    { q: 'Posso substituir depósitos que já fiz em dinheiro?', a: 'Sim. Conforme decisão do CNJ, a substituição pode ocorrer a qualquer tempo. A empresa apresenta a apólice e requer a liberação dos valores depositados, recuperando caixa de processos antigos.' },
    { q: 'O seguro garantia vale para qualquer recurso trabalhista?', a: 'Vale para os recursos que exigem depósito recursal (ordinário, de revista, entre outros) e também para a fase de execução, cada um com a garantia estruturada conforme a etapa do processo.' },
    { q: 'E se a empresa perder o processo?', a: 'A obrigação de pagar continua sendo da empresa. A seguradora só deposita em juízo se a empresa não pagar após a intimação, e nesse caso cobra o reembolso do tomador. O seguro não é uma transferência da dívida, é uma garantia de liquidez para o processo.' },
    { q: 'Quanto custa?', a: 'Depende do perfil da sua empresa, do valor e do prazo. Por isso a cotação é feita com várias seguradoras, para achar a melhor taxa para o seu caso.' },
  ],
  'seguro-garantia-locaticia': [
    { q: 'A Garantia Locatícia substitui o fiador em contratos de aluguel comercial?', a: 'Sim. A Lei do Inquilinato (Lei 8.245/91) prevê o seguro de fiança locatícia como modalidade de garantia em contratos de locação, no art. 37, III, substituindo fiador, depósito caução e título de capitalização. É amplamente aceito pelas principais imobiliárias e proprietários.' },
    { q: 'Qual o custo da Garantia Locatícia comparado ao depósito caução?', a: 'Com depósito caução, a empresa imobiliza 3 meses de aluguel que ficam bloqueados durante todo o contrato. Com a Garantia Locatícia, paga-se um prêmio anual (geralmente entre 8% e 12% do valor garantido) e o capital fica disponível para o negócio.' },
    { q: 'Em quanto tempo a Garantia Locatícia é aprovada?', a: 'A análise e aprovação da Garantia Locatícia são feitas em horas, ideal para fechar contratos rapidamente. A F&G Corretora gerencia todo o processo junto às seguradoras parceiras.' },
    { q: 'A Garantia Locatícia é aceita em contratos de locação de galpões e espaços industriais?', a: 'Sim. A Garantia Locatícia é aceita em locações comerciais de qualquer tipo, incluindo galpões, escritórios, salas comerciais e espaços industriais, desde que o locador aceite o seguro de fiança locatícia como modalidade de garantia.' },
  ],
  'seguro-garantia-adicional': [
    { q: 'Quando a Lei 14.133/21 exige o Seguro Garantia Adicional?', a: 'Nas contratações de obras e serviços de engenharia, quando a proposta vencedora fica abaixo de 85% do valor orçado pela Administração (Lei 14.133/21, art. 59, § 5º). O edital traz a regra e o prazo para apresentar a garantia.' },
    { q: 'O que acontece se minha proposta ficou abaixo de 85% e eu não contratar o Seguro Garantia Adicional?', a: 'A garantia adicional é exigida pela lei nesses casos, e o edital define o prazo e as consequências de não apresentá-la. Por isso vale providenciar a apólice assim que a proposta for aceita.' },
    { q: 'O Seguro Garantia Adicional pode ser emitido junto com o Licitante?', a: 'Sim. A F&G Corretora emite o Seguro Garantia Adicional junto com o Licitante, no mesmo processo e prazo de até 2 horas, para que a empresa não perca o prazo de assinatura do contrato.' },
    { q: 'Qual o valor do Seguro Garantia Adicional?', a: 'A lei fala na diferença entre o valor orçado pela Administração e o valor da proposta (art. 59, § 5º). A orientação didática do TCU exemplifica o cálculo a partir da linha dos 85%, e o entendimento pode variar conforme o tribunal de contas do órgão. Eu confiro no edital qual conta vale para a sua licitação.' },
  ],
  // Mesmas perguntas visíveis na página (pagina.faq da Energia em content.ts)
  'seguro-garantia-energia': [
    { q: 'Para que serve a garantia no contrato de energia?', a: 'No mercado livre, quase todo contrato de compra de energia exige garantia financeira. O caminho padrão é fiança bancária ou caução, e o seguro garantia faz o mesmo papel para a comercializadora.' },
    { q: 'Qual a diferença para a fiança bancária?', a: 'A fiança sai do limite de crédito da empresa no banco, com custo e reciprocidade. Com a apólice, o limite bancário fica livre para capital de giro e investimento.' },
    { q: 'O que preciso para começar?', a: 'O contrato de compra e venda de energia (ou a minuta), o valor e o prazo da garantia exigida e o CNPJ da empresa. Com isso eu levo a operação às seguradoras e cuido do cadastro.' },
    { q: 'Serve para renovar ou fechar com outra comercializadora?', a: 'Sim. A apólice sai com o valor e o prazo que cada contrato pede, então dá para renovar, aumentar volume ou fechar com comercializadora nova sem passar pelo banco outra vez.' },
    { q: 'Quanto custa?', a: 'O custo é um percentual ao ano sobre o valor garantido, definido caso a caso pelo perfil da empresa, pelo valor e pelo prazo.' },
  ],
  // Mesmas perguntas visíveis na página (pagina.faq do Aduaneiro em content.ts)
  'seguro-garantia-aduaneiro': [
    { q: "Quem contrata o seguro aduaneiro?", a: "Quem precisa prestar a garantia do trânsito, normalmente o transportador ou o beneficiário do regime. A apólice sai com a União como segurada." },
    { q: "Toda operação de trânsito exige garantia?", a: "Não. A IN SRF 248/2002 (art. 22, § 3º) prevê casos de dispensa, como transportador com patrimônio líquido acima de R$ 2 milhões e trânsitos amparados por determinados documentos, como o MIC-DTA. Antes de cotar, eu confiro se o seu caso se enquadra." },
    { q: "Qual o valor da apólice?", a: "A garantia de cada trânsito é calculada pelo Siscomex Trânsito com base nos tributos suspensos. A importância segurada da apólice é dimensionada para o volume de operações da empresa, para não faltar saldo." },
    { q: "Onde a apólice é apresentada?", a: "Na mesma unidade da Receita Federal em que foi formalizado o Termo de Responsabilidade para Trânsito Aduaneiro (TRTA)." },
    { q: "Qual a vantagem em relação ao depósito ou à fiança?", a: "No depósito, o dinheiro fica parado enquanto houver operações. Na fiança bancária, a garantia consome limite de crédito no banco. Com a apólice, o caixa e o limite bancário ficam livres." },
    { q: "Quanto custa?", a: "Depende do perfil da sua empresa, do valor garantido e do prazo. Por isso a cotação é feita com várias seguradoras, para achar a melhor taxa para o seu caso." },
  ],
  // Mesmas perguntas visíveis na página (faq de Cartórios em content.ts)
  'seguro-garantia-cartorios': [
    { q: "Todo cartório é obrigado a contratar seguro garantia?", a: "Não. A garantia só é exigida quando a declaração de solvência mostra déficit. Nesse caso o titular pode regularizar com mais bens ou aporte, ou apresentar seguro garantia ou fiança bancária (art. 13). Serventias da Classe 1 e as que estão sob interinidade ficam fora do Provimento (art. 19)." },
    { q: "O seguro garantia substitui a declaração de solvência?", a: "Não. As declarações de passivo (art. 3º) e de solvência (art. 8º) continuam obrigatórias. A apólice entra só para cobrir o déficit." },
    { q: "Qual deve ser o valor da apólice?", a: "100% do déficit de cobertura apurado (art. 13, § 2º, I)." },
    { q: "Por quanto tempo a apólice precisa valer?", a: "No mínimo 1 ano, com a renovação comprovada 30 dias antes do vencimento (art. 13, § 2º, II). A renovação não é automática, porque passa por nova análise de risco da seguradora. Por isso é bom começar a renovação bem antes desse prazo." },
    { q: "O valor da garantia muda?", a: "Muda. O valor é atualizado todo ano, junto com a nova declaração. A garantia é liberada quando uma nova declaração mostra que os bens voltaram a cobrir o passivo (art. 13, § 3º)." },
    { q: "Quanto custa?", a: "Depende do valor do déficit, do prazo e da análise de crédito que cada seguradora faz do titular. Depois do questionário de risco, enviamos a cotação das seguradoras que aceitarem o risco." },
    { q: "O que preciso enviar?", a: "O questionário de risco já mostra tudo o que é preciso: dados da serventia, quadro de empregados, indicadores financeiros e a lista de documentos do titular, além das declarações de passivo e de solvência. Os documentos podem ser enviados depois de responder o questionário." },
    { q: "Se a seguradora pagar, o titular fica livre da dívida?", a: "Não. A contratação inclui um contrato de contragarantia. Depois de pagar, a seguradora pode cobrar do titular o que indenizou." },
    { q: "Meu cartório é Classe 1. Preciso cumprir o Provimento?", a: "Não, a Classe 1 é dispensada (art. 19). Pelo Provimento 243/2026, a Classe 1 é a serventia com receita bruta semestral de até R$ 300.000, valor corrigido todo ano. Confirme a classe atual antes de concluir que a sua serventia está dispensada." },
    { q: "Em São Paulo, onde apresento a garantia?", a: "A CGJ orientou que as providências do Provimento 227 sejam tomadas junto ao Juízo Corregedor Permanente (Comunicado CG nº 724/2026)." },
    { q: "A F&G é a seguradora?", a: "Não. A F&G é uma corretora registrada na SUSEP (nº 242160653), dedicada exclusivamente a Seguro Garantia. Cotamos com seguradoras parceiras, e a aceitação depende da análise de risco de cada uma." },
  ],
}

function injectModalityFAQSchemas() {
  for (const [slug, faqs] of Object.entries(MODALITY_FAQS)) {
    const dir = join(DIST, slug)
    const p = join(dir, 'index.html')
    if (!existsSync(p)) continue
    let html = readFileSync(p, 'utf-8')
    if (html.includes('"FAQPage"')) continue
    const schema = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': { '@type': 'Answer', 'text': f.a }
      }))
    }, null, 2)
    const tag = `  <script type="application/ld+json">\n${schema}\n  </script>`
    html = html.replace('</head>', tag + '\n</head>')
    writeFileSync(p, html)
    console.log(`✅ FAQPage schema → /${slug}/`)
  }
}
injectModalityFAQSchemas()

// ── 11b. BreadcrumbList + Service para páginas de modalidade ─────────────────
// Textos vêm de scripts/seo-routes.json (o mesmo title/description publicado),
// então o schema nunca diverge do que a página já diz. Sem preço, nota nem
// disponibilidade: só o que o site já afirma.
function injectModalityBreadcrumbService() {
  const SITE = 'https://fegsegurogarantia.com.br'
  const rotas = JSON.parse(readFileSync(join(__dirname, 'seo-routes.json'), 'utf-8'))
  const fora = new Set(['home', 'perguntas-frequentes', 'blog', 'area-do-cliente'])
  for (const [chave, r] of Object.entries(rotas)) {
    if (fora.has(chave) || !r.slug) continue
    const p = join(DIST, r.slug, 'index.html')
    if (!existsSync(p)) continue
    let html = readFileSync(p, 'utf-8')
    if (html.includes('"BreadcrumbList"')) continue
    const nome = r.title.split(' | ')[0].trim()
    const url = `${SITE}/${r.slug}/`
    const breadcrumb = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Início', 'item': `${SITE}/` },
        { '@type': 'ListItem', 'position': 2, 'name': nome, 'item': url }
      ]
    }
    const service = {
      '@context': 'https://schema.org',
      '@type': 'Service',
      'name': nome,
      'serviceType': 'Seguro Garantia',
      'description': r.description,
      'url': url,
      'areaServed': { '@type': 'Country', 'name': 'Brasil' },
      'provider': { '@type': 'InsuranceAgency', 'name': 'F&G Seguro Garantia', 'url': `${SITE}/` }
    }
    const tags = [breadcrumb, service].map(s =>
      `  <script type="application/ld+json">\n${JSON.stringify(s, null, 2)}\n  </script>`
    ).join('\n')
    html = html.replace('</head>', tags + '\n</head>')
    writeFileSync(p, html)
    console.log(`✅ BreadcrumbList + Service → /${r.slug}/`)
  }
}
injectModalityBreadcrumbService()

// ── Blog from Markdown ──────────────────────────────────────────────────────
buildBlogFromMarkdown()

// ── 12. Home: InsuranceAgency + Organization + WebSite schemas ───────────────────
// Sem aggregateRating: a diretriz do Google exige que a nota venha de avaliacoes
// visiveis na propria pagina e nao seja autodeclarada; um 5.0 solto so arrisca
// acao manual por dados estruturados. Se um dia entrarem avaliacoes reais na
// home (Google Business Profile), volta com a fonte junto.
function injectHomeSchemas() {
  const p = join(DIST, 'index.html')
  if (!existsSync(p)) return
  let html = readFileSync(p, 'utf-8')
  if (html.includes('"InsuranceAgency"')) { console.log('✅ Home schemas já presentes'); return }
  const schemas = JSON.parse("[{\"@context\": \"https://schema.org\", \"@type\": \"InsuranceAgency\", \"name\": \"F&G Seguro Garantia\", \"alternateName\": \"F&G Corretora de Seguros\", \"description\": \"Corretora especializada em Seguro Garantia para licita\u00e7\u00f5es, execu\u00e7\u00e3o de contratos e processos judiciais. Emiss\u00e3o em at\u00e9 2 horas. Atendemos todo o Brasil.\", \"url\": \"https://fegsegurogarantia.com.br\", \"telephone\": \"+55-15-99861-8659\", \"address\": {\"@type\": \"PostalAddress\", \"addressLocality\": \"Boituva\", \"addressRegion\": \"SP\", \"addressCountry\": \"BR\"}, \"areaServed\": {\"@type\": \"Country\", \"name\": \"Brasil\"}, \"knowsAbout\": [\"Seguro Garantia Licitante\", \"Seguro Garantia de Execu\u00e7\u00e3o de Contrato\", \"Seguro Garantia Judicial\", \"Garantia Locat\u00edcia\", \"Lei 14.133/2021\"]}, {\"@context\": \"https://schema.org\", \"@type\": \"Organization\", \"name\": \"F&G Seguro Garantia\", \"url\": \"https://fegsegurogarantia.com.br\", \"logo\": \"https://fegsegurogarantia.com.br/logo-shield.png\", \"contactPoint\": {\"@type\": \"ContactPoint\", \"telephone\": \"+55-15-99861-8659\", \"contactType\": \"customer service\", \"areaServed\": \"BR\", \"availableLanguage\": \"pt-BR\"}}, {\"@context\": \"https://schema.org\", \"@type\": \"WebSite\", \"name\": \"F&G Seguro Garantia\", \"url\": \"https://fegsegurogarantia.com.br\"}]")
  const tags = schemas.map(s =>
    `  <script type="application/ld+json">\n${JSON.stringify(s, null, 2)}\n  </script>`
  ).join('\n')
  html = html.replace('</head>', tags + '\n</head>')
  writeFileSync(p, html)
  console.log('✅ Home schemas: InsuranceAgency + Organization + WebSite')
}
injectHomeSchemas()

// ── 13. FAQ: H1 pré-renderizado + FAQPage schema ─────────────────────────────────
function injectFAQPrerender() {
  const p = join(DIST, 'perguntas-frequentes', 'index.html')
  if (!existsSync(p)) return
  let html = readFileSync(p, 'utf-8')
  if (!html.includes('"FAQPage"')) {
    const faqSchema = JSON.parse("{\"@context\": \"https://schema.org\", \"@type\": \"FAQPage\", \"mainEntity\": [{\"@type\": \"Question\", \"name\": \"O que \u00e9 Seguro Garantia?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Seguro Garantia \u00e9 uma ap\u00f3lice emitida por uma seguradora que garante ao benefici\u00e1rio (contratante, \u00f3rg\u00e3o p\u00fablico ou credor) que o tomador (contratado, licitante ou devedor) vai cumprir suas obriga\u00e7\u00f5es. Se o tomador n\u00e3o cumprir, a seguradora indeniza o benefici\u00e1rio. \u00c9 diferente de seguro de danos: o objetivo \u00e9 garantir o cumprimento de uma obriga\u00e7\u00e3o, n\u00e3o cobrir acidentes ou perdas.\"}}, {\"@type\": \"Question\", \"name\": \"Qual a diferen\u00e7a entre Seguro Garantia e cau\u00e7\u00e3o em dinheiro?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Com cau\u00e7\u00e3o em dinheiro, a empresa deposita o valor exigido e o dinheiro fica bloqueado durante toda a vig\u00eancia do contrato. Com Seguro Garantia, a empresa paga apenas um pr\u00eamio (percentual sobre o valor garantido) e mant\u00e9m o capital dispon\u00edvel para o neg\u00f3cio. Para contratos longos e de alto valor, a diferen\u00e7a financeira \u00e9 muito significativa.\"}}, {\"@type\": \"Question\", \"name\": \"Qual a diferen\u00e7a entre Seguro Garantia e carta fian\u00e7a banc\u00e1ria?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"A carta fian\u00e7a banc\u00e1ria tamb\u00e9m \u00e9 aceita como garantia, mas ela consome o limite de cr\u00e9dito da empresa junto ao banco, o que pode impedir outros financiamentos. O Seguro Garantia n\u00e3o consome limite banc\u00e1rio e costuma ter pr\u00eamio menor do que os encargos cobrados pelos bancos. Para empresas que precisam manter cr\u00e9dito dispon\u00edvel, o Seguro Garantia \u00e9 estrategicamente mais vantajoso.\"}}, {\"@type\": \"Question\", \"name\": \"Em quantas horas a ap\u00f3lice de Seguro Garantia \u00e9 emitida?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Para contratos padr\u00e3o, emitimos em at\u00e9 2 horas ap\u00f3s o recebimento do edital ou contrato e das informa\u00e7\u00f5es da empresa. Contratos de valores elevados ou alta complexidade podem demandar um dia a mais para an\u00e1lise de risco pela seguradora. Urg\u00eancias s\u00e3o tratadas com prioridade. Fale conosco pelo WhatsApp.\"}}, {\"@type\": \"Question\", \"name\": \"Quais documentos s\u00e3o necess\u00e1rios para contratar o Seguro Garantia?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Na maioria dos casos, pedimos: CNPJ, contrato social, balan\u00e7o patrimonial dos \u00faltimos dois anos, DRE e o edital ou contrato objeto da garantia. Para empresas menores ou contratos de baixo valor, a documenta\u00e7\u00e3o pode ser simplificada. Tratamos cada caso individualmente.\"}}, {\"@type\": \"Question\", \"name\": \"O \u00f3rg\u00e3o p\u00fablico pode recusar o Seguro Garantia?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Quando o edital exige garantia do contrato, a Lei 14.133/21 (art. 96, \u00a7 1\u00ba) deixa a escolha da modalidade com a empresa contratada: cau\u00e7\u00e3o em dinheiro ou t\u00edtulos, seguro-garantia, fian\u00e7a banc\u00e1ria ou t\u00edtulo de capitaliza\u00e7\u00e3o. Antes de contratar, conferimos no edital as condi\u00e7\u00f5es pedidas para a ap\u00f3lice.\"}}, {\"@type\": \"Question\", \"name\": \"O que acontece se a empresa n\u00e3o cumprir o contrato?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"A seguradora paga a indeniza\u00e7\u00e3o ao benefici\u00e1rio (contratante) at\u00e9 o limite da ap\u00f3lice. Depois, a seguradora tem o direito de cobrar esse valor da empresa tomadora. O Seguro Garantia n\u00e3o elimina a responsabilidade da empresa. Ele garante que o contratante receber\u00e1 a indeniza\u00e7\u00e3o.\"}}, {\"@type\": \"Question\", \"name\": \"Empresa pequena pode contratar Seguro Garantia?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Sim. Trabalhamos com empresas de todos os portes, desde MEIs at\u00e9 grandes corpora\u00e7\u00f5es. Para empresas menores, o Seguro Garantia pode ser ainda mais estrat\u00e9gico, pois abre portas para contratos que antes eram imposs\u00edveis por falta de capital para cau\u00e7\u00e3o.\"}}, {\"@type\": \"Question\", \"name\": \"O Seguro Garantia Judicial \u00e9 aceito em execu\u00e7\u00e3o fiscal?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Sim. A Lei de Execu\u00e7\u00e3o Fiscal (Lei 6.830/80, art. 9\u00ba, II) admite o seguro garantia para garantir a execu\u00e7\u00e3o, com os mesmos efeitos da penhora (art. 9\u00ba, \u00a7 3\u00ba). Para d\u00e9bitos federais, a Portaria PGFN 2.044/2024 define os requisitos da ap\u00f3lice, e estados e munic\u00edpios podem ter regras pr\u00f3prias. Eu confiro as exig\u00eancias do seu caso antes de emitir.\"}}, {\"@type\": \"Question\", \"name\": \"Voc\u00eas atendem fora de Boituva (SP)?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Atendemos todo o Brasil de forma 100% digital. Editais, contratos, documentos e ap\u00f3lices de Seguro Garantia s\u00e3o enviados eletronicamente. N\u00e3o \u00e9 necess\u00e1rio nenhum deslocamento. Fale conosco pelo WhatsApp e resolvemos tudo remotamente.\"}}]}")
    const tag = `  <script type="application/ld+json">\n${JSON.stringify(faqSchema, null, 2)}\n  </script>`
    html = html.replace('</head>', tag + '\n</head>')
  }
  if (!html.includes('<h1')) {
    const pre = `<div style="font-family:system-ui,sans-serif;padding:4rem 1.5rem 2rem;max-width:900px;margin:0 auto;"><h1 style="font-size:clamp(24px,3vw,38px);font-weight:800;color:#243444;line-height:1.2;margin:0 0 12px;">Perguntas Frequentes sobre Seguro Garantia</h1><p style="font-size:16px;color:#4B5563;line-height:1.65;">Tire suas dúvidas sobre prazos, custos, documentos e como funciona o Seguro Garantia.</p></div>`
    html = html.replace('<div id="root"></div>', `<div id="root">${pre}</div>`)
  }
  writeFileSync(p, html)
  console.log('✅ /perguntas-frequentes/: H1 + FAQPage schema (10 Q&As)')
}
injectFAQPrerender()

// ── 14. Home: H1 pré-renderizado ─────────────────────────────────────────────
function injectHomeH1() {
  const p = join(DIST, 'index.html')
  if (!existsSync(p)) return
  let html = readFileSync(p, 'utf-8')
  if (html.includes('<h1')) { console.log('✅ Home H1 já presente'); return }
  const pre = [
    '<div style="font-family:system-ui,sans-serif;padding:4rem 1.5rem 1rem;max-width:900px;margin:0 auto;">',
    '<h1 style="font-size:clamp(26px,3vw,42px);font-weight:800;color:#243444;line-height:1.2;margin:0 0 10px;">',
    'Seguro Garantia para Licitações e Contratos com Órgãos Públicos',
    '</h1>',
    '<p style="font-size:18px;color:#8B5E3C;font-style:italic;margin:0;">',
    'para quem não pode perder prazo nem travar caixa',
    '</p>',
    '</div>',
  ].join('')
  html = html.replace('<div id="root"></div>', `<div id="root">${pre}</div>`)
  writeFileSync(p, html)
  console.log('✅ Home H1: "Seguro Garantia para Licitações e Contratos com Órgãos Públicos"')
}
injectHomeH1()


// ── Material pages com captura de lead ────────────────────────────────────────
buildMaterialPages(DIST, join(DIST, 'sitemap.xml'))

// ── 16. sitemap.xml: lastmod por URL ─────────────────────────────────────────
// O Google usa o lastmod para decidir o que recrawlar. Fontes, em ordem:
// artigo do blog = date do frontmatter; demais rotas = data do ultimo commit
// dos arquivos que geram a pagina (git), ou a data de modificacao do arquivo
// quando o git nao estiver disponivel no ambiente de build.
function dataFonte(...arquivos) {
  const existentes = arquivos.map(a => join(ROOT, a)).filter(existsSync)
  if (existentes.length === 0) return null
  let melhor = null
  for (const f of existentes) {
    let d = null
    try {
      const { execSync } = require('child_process')
      d = execSync(`git log -1 --format=%cs -- "${f}"`, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() || null
    } catch { /* sem git: usa mtime */ }
    if (!d) d = statSync(f).mtime.toISOString().slice(0, 10)
    if (!melhor || d > melhor) melhor = d
  }
  return melhor
}
function lastmodDaUrl(url) {
  const path = url.replace('https://fegsegurogarantia.com.br', '')
  const blog = /^\/blog\/([^/]+)\/$/.exec(path)
  if (blog) {
    const md = join(ROOT, 'content', 'blog', blog[1] + '.md')
    if (existsSync(md)) {
      const m = /^date:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(readFileSync(md, 'utf-8'))
      if (m) return m[1]
    }
    return dataFonte(`dist/blog/${blog[1]}/index.html`)
  }
  if (path === '/') return dataFonte('legacy/prerender/home.html', 'legacy/index.html', 'src/pages/Home.tsx')
  if (path === '/blog/') {
    const datas = readdirSync(join(ROOT, 'content', 'blog')).filter(f => f.endsWith('.md'))
      .map(f => (/^date:\s*["']?(\d{4}-\d{2}-\d{2})/m.exec(readFileSync(join(ROOT, 'content', 'blog', f), 'utf-8')) || [])[1]).filter(Boolean)
    return datas.sort().pop() || dataFonte('scripts/build-blog.mjs')
  }
  if (path.startsWith('/materiais/')) return dataFonte('scripts/build-blog.mjs')
  const slug = path.replace(/^\/|\/$/g, '')
  return dataFonte(`legacy/prerender/${slug}.html`, 'src/data/content.ts', `src/pages/${slug === 'perguntas-frequentes' ? 'FAQ' : 'Modalidade'}.tsx`)
}
function injectSitemapLastmod() {
  const p = join(DIST, 'sitemap.xml')
  if (!existsSync(p)) return
  let n = 0
  const xml = readFileSync(p, 'utf-8').replace(/<url><loc>([^<]+)<\/loc>(?!<lastmod>)/g, (m, url) => {
    const d = lastmodDaUrl(url)
    if (!d) return m
    n++
    return `<url><loc>${url}</loc><lastmod>${d}</lastmod>`
  })
  writeFileSync(p, xml)
  console.log(`✅ sitemap.xml: lastmod em ${n} URL(s)`)
}
injectSitemapLastmod()

// ── 11. Consentimento de cookies (LGPD + Google Consent Mode v2) ─────────────
// Injeta logo após <head>, ANTES do gtag.js, o padrão "negado" (ou a escolha já
// salva pelo visitante) e o banner /cookies.js. Vale para todo HTML de dist/.
const CONSENT_SNIPPET = `
  <!-- Consentimento de cookies (LGPD): padrão negado até o visitante escolher -->
  <script id="fg-consent-default">
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    (function(){
      var c = null;
      try { c = JSON.parse(localStorage.getItem('fg_cookie_consent')); } catch (e) {}
      if (!c || c.v !== 1) c = {};
      var a = c.analytics ? 'granted' : 'denied';
      var m = c.marketing ? 'granted' : 'denied';
      gtag('consent', 'default', {
        analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m,
        functionality_storage: 'granted', security_storage: 'granted', wait_for_update: 500
      });
      if (m === 'denied') gtag('set', 'ads_data_redaction', true);
    })();
  </script>
  <script src="/cookies.js?v=2" defer></script>`

function injectConsent(html) {
  if (html.includes('fg-consent-default')) return html
  const m = /<head[^>]*>/i.exec(html)
  if (!m) return html
  const i = m.index + m[0].length
  return html.slice(0, i) + CONSENT_SNIPPET + html.slice(i)
}

function injectConsentInDir(dir) {
  let n = 0
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry)
    if (statSync(p).isDirectory()) { n += injectConsentInDir(p); continue }
    if (!entry.endsWith('.html')) continue
    const original = readFileSync(p, 'utf-8')
    const updated = injectConsent(original)
    if (updated !== original) { writeFileSync(p, updated); n++ }
  }
  return n
}
console.log(`✅ Consentimento de cookies injetado em ${injectConsentInDir(DIST)} HTML(s)`)

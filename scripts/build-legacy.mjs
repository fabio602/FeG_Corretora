import { HEAD_CASCA, topo, RODAPE } from './casca.mjs'
import { buildBlogFromMarkdown, buildMaterialPages } from './build-blog.mjs'
import { ORG_REF, ORG_FULL, WEBSITE } from './schema-org.mjs'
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

// ── Google Ads: conversão "Lead formulário" com conversões avançadas ─────────
// Preencha com o ID (AW-...) e o rótulo da ação de conversão criada no Google Ads.
// Enquanto estiver com X, nada do Google Ads é carregado no site.
const ADS_ID         = 'AW-17525098702'
const ADS_LEAD_LABEL = 'GNqRCJjpt8sdEM6Rz6RB'
const ADS_ATIVO = /^AW-\d+$/.test(ADS_ID) && !/X{4}/.test(ADS_LEAD_LABEL)
const ADS_CONFIG = ADS_ATIVO ? `
    gtag('config', '${ADS_ID}', {allow_enhanced_conversions: true});
    window.FG_ADS_LEAD = '${ADS_ID}/${ADS_LEAD_LABEL}';` : ''

const GA4_SNIPPET = `
  <!-- Google Analytics 4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${GA_ID}', {send_page_view: false});${ADS_CONFIG}
  </script>
  <script src="/ga4-spa.js?v=2" defer></script>`

/** Injeta o snippet GA4 antes de </head> em qualquer HTML que ainda não o tenha. */
function injectGA4(html) {
  // Só conta como "já tem" quem carrega o gtag.js: página que apenas chama gtag() em
  // eventos (ex.: /simulador/) também precisa do snippet.
  if (html.includes('googletagmanager.com/gtag/js')) return html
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
copyFileSync(join(LEGACY, 'assets', 'index-DjeR262k.js'),  join(DIST, 'assets', 'index-DjeR262k.js'))
copyFileSync(join(LEGACY, 'assets', 'index-9-htOvxW.css'), join(DIST, 'assets', 'index-9-htOvxW.css'))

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

// Páginas próprias (São Paulo e simulador): menu e rodapé iguais aos do resto do site
for (const p of ['corretora-seguro-garantia-sao-paulo', 'simulador']) {
  const f = join(DIST, p, 'index.html')
  const html = readFileSync(f, 'utf-8')
    .replace('<!--CASCA:HEAD-->', () => HEAD_CASCA)
    .replace('<!--CASCA:TOPO-FOTO-->', () => topo(true))
    .replace('<!--CASCA:TOPO-->', () => topo(false))
    .replace('<!--CASCA:RODAPE-->', () => RODAPE)
  if (html.includes('<!--CASCA:')) throw new Error(`Marcador CASCA sobrando em ${p}`)
  writeFileSync(f, html)
}
console.log('✅ Menu e rodapé nas páginas de São Paulo e simulador')

// ── 5. Escreve dist/index.html (home) ───────────────────────────────────────
// Snapshots HTML das rotas da SPA, gerados por scripts/prerender.mjs
// (renderToString de src/). Vao dentro do <div id="root"> para o Google ler o
// conteudo completo sem executar JS; o React substitui tudo ao montar.
const PRERENDER = join(LEGACY, 'prerender')
function snapshot(nome) {
  const p = join(PRERENDER, nome + '.html')
  return existsSync(p) ? readFileSync(p, 'utf-8') : null
}

// O snapshot comeca com as tags que o React/Helmet iça para o <head> no navegador
// (preload de imagens, <title>, <meta>, canonical). Dentro do <body> elas so duplicam
// o <head> real, e o <title> duplicado vinha com texto diferente. Tira o bloco inteiro.
const semMetaDuplicada = (html) => html
  .replace(/^(?:\s*(?:<link\b[^>]*>|<meta\b[^>]*>|<title>[^<]*<\/title>))+/, '')
  .replace(/<meta (?:name="description"|property="og:description") [^>]*>/g, '')
// A home é uma página própria, sem React: legacy/index.html vai inteiro para o ar.
writeFileSync(join(DIST, 'index.html'), injectGA4(readFileSync(join(LEGACY, 'index.html'), 'utf-8')))
console.log('✅ dist/index.html (home)')

// ── 6. Gera dist/<rota>/index.html com SEO + GA4 ───────────────────────────
const routes = JSON.parse(readFileSync(join(__dirname, 'seo-routes.json'), 'utf-8'))

// scroll-top.js, hero-v4.js, reviews.js e ui-fixes.js sairam daqui:
// os arquivos nao existem no repositorio e davam 404 em toda pagina interna.
// O bundle React ja faz o que eles faziam (ScrollToTop, carrossel de avaliacoes).
const ASSET_BLOCK = `  <script type="module" crossorigin src="/assets/index-DjeR262k.js"></script>
  <link rel="preload" as="style" href="/assets/index-9-htOvxW.css">
  <link rel="stylesheet" crossorigin href="/assets/index-9-htOvxW.css">`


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
    fullDesc: 'Em obras e serviços de engenharia, quando a proposta vencedora fica abaixo de 85% do valor orçado pela Administração, a Lei 14.133/21 (art. 59, § 5º) exige do vencedor uma garantia adicional, além das demais garantias do contrato. A F&G emite em até 2 horas após o recebimento dos documentos, sujeito à análise da seguradora.',
    benefits: ['Cumpre exigência do art. 59, § 5º', 'Emitido junto com a garantia de execução', 'Sem perder o contrato', 'Análise expressa'],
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

// Foto da capa das modalidades: pré-carrega só a versão que a tela vai usar.
function preloadCapa(slug) {
  const foto = /class="m-capa">[\s\S]*?<img src="([^"]+)\.webp"/.exec(snapshot(slug) || '')?.[1]
  if (!foto) return ''
  return `  <link rel="preload" href="${foto}.webp" as="image" type="image/webp" fetchpriority="high" media="(min-width: 500.02px)" />
  <link rel="preload" href="${foto}-cel.webp" as="image" type="image/webp" fetchpriority="high" media="(max-width: 500px)" />
`
}

const escAttr = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
function buildRouteHtml({ title, description, canonical, og_title, og_description, og_image, og_image_alt, slug }) {
  const alt = escAttr(og_image_alt || 'F&G Seguro Garantia')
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
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:image" content="${og_image}" />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${alt}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${og_title}" />
  <meta name="twitter:description" content="${og_description}" />
  <meta name="twitter:image" content="${og_image}" />
  <meta name="twitter:image:alt" content="${alt}" />
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#1A2733" />

  <link rel="dns-prefetch" href="https://hub.fegsegurogarantia.com" />
  <link rel="dns-prefetch" href="https://wa.me" />

  <link rel="preload" href="/fonts/geist-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/geist-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
${preloadCapa(slug)}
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
    'publisher': ORG_REF,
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
// Perguntas e respostas saem do próprio HTML da página (src/components/Perguntas.tsx),
// para o Google ler exatamente o que o visitante vê. Para mudar, edite content.ts.
const RE_PERGUNTA = /<details class="m-dv"><summary><h[23]>([\s\S]*?)<\/h[23]>[\s\S]*?<\/summary><p>([\s\S]*?)<\/p><\/details>/g
function injectModalityFAQSchemas() {
  for (const slug of Object.keys(routes).filter(k => k.startsWith('seguro-garantia-'))) {
    const p = join(DIST, slug, 'index.html')
    if (!existsSync(p)) continue
    let html = readFileSync(p, 'utf-8')
    if (html.includes('"FAQPage"')) continue
    const faqs = [...html.matchAll(RE_PERGUNTA)].map(m => ({ q: stripHtmlTags(m[1]), a: stripHtmlTags(m[2]) }))
    if (faqs.length === 0) throw new Error(`/${slug}/: nenhuma pergunta encontrada no HTML da página`)
    const schema = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': faqs.map(f => ({
        '@type': 'Question',
        'name': f.q,
        'acceptedAnswer': { '@type': 'Answer', 'text': f.a }
      }))
    }, null, 2)
    html = html.replace('</head>', () => `  <script type="application/ld+json">\n${schema}\n  </script>\n</head>`)
    writeFileSync(p, html)
    console.log(`✅ FAQPage schema (${faqs.length}) → /${slug}/`)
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
      'provider': ORG_REF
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
  // Ficha unica da empresa (scripts/schema-org.mjs) + WebSite apontando para ela.
  const schemas = [ORG_FULL, WEBSITE]
  const tags = schemas.map(s =>
    `  <script type="application/ld+json">\n${JSON.stringify(s, null, 2)}\n  </script>`
  ).join('\n')
  html = html.replace('</head>', tags + '\n</head>')
  writeFileSync(p, html)
  console.log('✅ Home schemas: InsuranceAgency (ficha única) + WebSite')
}
injectHomeSchemas()

// ── 13. FAQ: H1 pré-renderizado + FAQPage schema ─────────────────────────────────
function injectFAQPrerender() {
  const p = join(DIST, 'perguntas-frequentes', 'index.html')
  if (!existsSync(p)) return
  let html = readFileSync(p, 'utf-8')
  if (!html.includes('"FAQPage"')) {
    // Perguntas e respostas saem do proprio HTML da pagina (snapshot de src/pages/FAQ.tsx),
    // para o schema bater palavra por palavra com o que o visitante ve.
    const texto = (t) => stripHtmlTags(t)
    const pares = []
    const re = RE_PERGUNTA
    re.lastIndex = 0
    let m
    while ((m = re.exec(html)) !== null) {
      const q = texto(m[1]), a = texto(m[2])
      if (q && a) pares.push({ q, a })
    }
    if (pares.length) {
      const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: pares.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
      }
      const tag = `  <script type="application/ld+json">\n${JSON.stringify(faqSchema, null, 2)}\n  </script>`
      html = html.replace('</head>', tag + '\n</head>')
      console.log(`✅ /perguntas-frequentes/: FAQPage com ${pares.length} perguntas visíveis`)
    } else {
      console.warn('⚠️  /perguntas-frequentes/: nenhuma pergunta encontrada no HTML; FAQPage não gerado')
    }
  }
  if (!html.includes('<h1')) {
    const pre = `<div style="font-family:system-ui,sans-serif;padding:4rem 1.5rem 2rem;max-width:900px;margin:0 auto;"><h1 style="font-size:clamp(24px,3vw,38px);font-weight:800;color:#243444;line-height:1.2;margin:0 0 12px;">Perguntas Frequentes sobre Seguro Garantia</h1><p style="font-size:16px;color:#4B5563;line-height:1.65;">Tire suas dúvidas sobre prazos, custos, documentos e como funciona o Seguro Garantia.</p></div>`
    html = html.replace('<div id="root"></div>', `<div id="root">${pre}</div>`)
  }
  writeFileSync(p, html)
}
injectFAQPrerender()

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
  if (path === '/') return dataFonte('legacy/index.html')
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
  <script src="/cookies.js?v=5" defer></script>`

function injectConsent(html) {
  if (html.includes('fg-consent-default')) return html
  // O charset tem de vir nos primeiros 1024 bytes: sai de onde estiver e vai para o topo.
  html = html.replace(/\s*<meta charset="[^"]*"\s*\/?>/i, '')
  const m = /<head[^>]*>/i.exec(html)
  if (!m) return html
  const i = m.index + m[0].length
  return html.slice(0, i) + '\n  <meta charset="UTF-8" />' + CONSENT_SNIPPET + html.slice(i)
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
// ── 17. Confere os links para o blog nas páginas de modalidade ───────────────
// Home: links internos, imagens e fontes têm de existir, e as perguntas do JSON-LD
// têm de ser as mesmas que aparecem na página.
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf-8')
  for (const [, alvo] of home.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    if (!existsSync(join(DIST, alvo, alvo.endsWith('/') ? 'index.html' : ''))) throw new Error(`A home aponta para ${alvo}, que não existe`)
  }
  const visivel = stripHtmlTags(home.slice(home.indexOf('<body')))
  const faq = [...home.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1])).find(d => d['@type'] === 'FAQPage')
  for (const q of faq.mainEntity) {
    for (const t of [q.name, q.acceptedAnswer.text]) if (!visivel.includes(t)) throw new Error(`Home: o JSON-LD diz algo que não está na página: ${t.slice(0, 60)}`)
  }
}
for (const slug of Object.keys(routes).filter(k => k.startsWith('seguro-garantia-'))) {
  const p = join(DIST, slug, 'index.html')
  if (!existsSync(p)) continue
  for (const [, alvo] of readFileSync(p, 'utf-8').matchAll(/href="\/blog\/([^"\/]+)\/"/g)) {
    if (!existsSync(join(DIST, 'blog', alvo, 'index.html'))) throw new Error(`/${slug}/ aponta para /blog/${alvo}/, que não existe`)
  }
}

// ── 18. Injeta GA4 em todos os HTMLs ─────────────────────────────────────────
// Tem de ficar aqui no fim, depois que o blog e os materiais já foram gerados (senão
// eles saem sem medição). O consentimento abaixo entra logo após <head>, antes do gtag.js.
injectGA4InDir(DIST)
console.log('✅ GA4 injetado em todos os HTMLs')

console.log(`✅ Consentimento de cookies injetado em ${injectConsentInDir(DIST)} HTML(s)`)

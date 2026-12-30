/**
 * build-blog.mjs
 * Gera dist/blog/{slug}/index.html a partir de content/blog/{slug}.md
 * e dist/blog/index.html com a listagem visual.
 */

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'
import { createHash } from 'crypto'
import { ORG_REF, LINKEDIN_FABIO } from './schema-org.mjs'
import { HEAD_CASCA, topo, RODAPE, SETA, SETA_G } from './casca.mjs'

const require = createRequire(import.meta.url)
const matter  = require('gray-matter')
const { marked } = require('marked')

const __dirname = dirname(fileURLToPath(import.meta.url))
const CONTENT   = join(__dirname, '..', 'content', 'blog')
const DIST_BLOG = join(__dirname, '..', 'dist', 'blog')
const SITEMAP   = join(__dirname, '..', 'dist', 'sitemap.xml')
const PUBLIC_DIR = join(__dirname, '..', 'public')
function carimba(caminho) {
  const arq = join(PUBLIC_DIR, caminho.replace(/^\//, '').split('?')[0])
  if (!existsSync(arq)) return caminho
  const h = createHash('sha1').update(readFileSync(arq)).digest('hex').slice(0, 8)
  return `${caminho}?v=${h}`
}

const WA_URL    = 'https://wa.me/5515998618659?text=Ol%C3%A1%2C%20gostaria%20de%20uma%20cota%C3%A7%C3%A3o%20de%20Seguro%20Garantia.'
const BASE_URL  = 'https://fegsegurogarantia.com.br'

// ── Autores (edite aqui para ajustar bio) ────────────────────────────────────
const AUTHORS = {
  'fabio-lima': {
    name:     'Fábio Lima',
    initials: 'FL',
    avatar:   '/fabio-autor.webp',
    bio:      'Administrador de formação e corretor dedicado exclusivamente a Seguro Garantia, em todas as modalidades. Fundador da F&G Corretora.',
    wa:       WA_URL,
  },
}

// ── CTA da sidebar (edite aqui) ──────────────────────────────────────────────
const SIDEBAR_CTA = {
  titulo: 'Precisa de Seguro Garantia?',
  subtitulo: 'Me mande o edital, o contrato ou o processo.',
  wa: WA_URL,
}

// ── Botões do CTA ────────────────────────────────────────────────────────────
// Por padrão o CTA do artigo leva ao WhatsApp. Com `cta_link` (e `cta_botao`)
// no frontmatter, o botão principal leva a esse link (ex.: um formulário) e o
// WhatsApp vira uma segunda opção logo abaixo.
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const botao = (href, texto, classe = '') =>
  `<a href="${escAttr(href)}" class="fg-btn ${classe}" target="_blank" rel="noopener"><span class="fg-btn-t">${escAttr(texto)}</span>${SETA}</a>`

function ctaBotoes(fm) {
  if (!fm.cta_link) return botao(WA_URL, 'Falar pelo WhatsApp', 'fg-btn--navy')
  return botao(fm.cta_link, fm.cta_botao || 'Começar agora', 'fg-btn--navy') +
    `<br><a href="${escAttr(fm.cta_whatsapp || WA_URL)}" class="a-alt" target="_blank" rel="noopener">Prefere conversar? Fale pelo WhatsApp</a>`
}

function sidebarCtaBotoes(fm) {
  if (!fm.cta_link) return botao(WA_URL, 'Falar pelo WhatsApp')
  return botao(fm.cta_link, fm.cta_botao || 'Começar agora') +
    `<a href="${escAttr(fm.cta_whatsapp || WA_URL)}" class="a-alt" target="_blank" rel="noopener">ou fale pelo WhatsApp</a>`
}

// ── Página da modalidade ligada a cada artigo (link interno) ─────────────────
// Cada artigo aponta para a página de modalidade do mesmo assunto, dentro do
// quadro de CTA. Ajuda o Google a entender qual página do site responde por
// cada tema. Artigo sem entrada aqui fica sem o link.
const MODALIDADE_DO_ARTIGO = {
  'garantia-de-proposta-pregao-eletronico-quando-entregar-apolice': ['/seguro-garantia-licitante/', 'Seguro Garantia Licitante'],
  'prazo-entregar-seguro-garantia-contrato-apos-vencer-licitacao':   ['/seguro-garantia-execucao-contrato/', 'Seguro Garantia de Execução de Contrato'],
  'aditivo-de-contrato-endosso-seguro-garantia':          ['/seguro-garantia-execucao-contrato/', 'Seguro Garantia de Execução de Contrato'],
  'cobertura-trabalhista-previdenciaria-seguro-garantia': ['/seguro-garantia-trabalhista-previdenciario/', 'Obrigações Trabalhistas e Previdenciárias'],
  'garantia-adicional-lei-14133':                         ['/seguro-garantia-adicional/', 'Seguro Garantia Adicional'],
  'garantia-de-execucao-contrato-lei-14133':              ['/seguro-garantia-execucao-contrato/', 'Seguro Garantia de Execução de Contrato'],
  'garantia-de-proposta-lei-14133':                       ['/seguro-garantia-licitante/', 'Seguro Garantia Licitante'],
  'seguro-fianca-locaticia-lei-inquilinato':              ['/seguro-garantia-locaticia/', 'Garantia Locatícia'],
  'seguro-garantia-adiantamento-de-pagamento':            ['/seguro-garantia-adiantamento-pagamento/', 'Seguro Garantia de Adiantamento de Pagamento'],
  'seguro-garantia-compra-e-venda-de-energia':            ['/seguro-garantia-energia/', 'Seguro Garantia de Compra e Venda de Energia'],
  'seguro-garantia-contratos-privados':                   ['/seguro-garantia-execucao-contrato/', 'Seguro Garantia de Execução de Contrato'],
  'seguro-garantia-deposito-recursal':                    ['/seguro-garantia-judicial-trabalhista/', 'Seguro Garantia Judicial Trabalhista'],
  'trocar-deposito-recursal-ja-pago-por-seguro-garantia': ['/seguro-garantia-judicial-trabalhista/', 'Seguro Garantia Judicial Trabalhista'],
  'seguro-garantia-judicial-trabalhista':                 ['/seguro-garantia-judicial-trabalhista/', 'Seguro Garantia Judicial Trabalhista'],
  'seguro-garantia-execucao-fiscal-icms-sao-paulo':        ['/seguro-garantia-judicial/', 'Seguro Garantia Judicial'],
  'seguro-garantia-judicial':                             ['/seguro-garantia-judicial/', 'Seguro Garantia Judicial'],
  'seguro-garantia-solvencia-trabalhista-cartorios':      ['/seguro-garantia-cartorios/', 'Seguro Garantia para Cartórios'],
}
function linkModalidade(fm) {
  const m = MODALIDADE_DO_ARTIGO[fm.slug]
  if (!m) return ''
  return `<a href="${m[0]}" class="a-alt">Conheça a página de ${m[1]}</a>`
}

// ── Categorias validas ────────────────────────────────────────────────────────
export const VALID_CATEGORIES = [
  'Licitação',
  'Execução de Contrato',
  'Judicial',
  'Trabalhista',
  'Locatício',
  'Responsabilidade Civil',
  'Cyber',
  'Para o seu negócio',
]

// ── Conteudos ricos (ativo: false = nao renderiza) ────────────────────────────
const RICH_CONTENTS = [
  {
    title: 'Simulador de garantia da Lei 14.133',
    link: '/blog/garantia-de-proposta-lei-14133/',
    ativo: true,
  },
  {
    title: 'De qual modalidade você precisa?',
    link: '/blog/o-que-e-seguro-garantia/',
    ativo: true,
  },
  {
    title: 'Checklist do licitante',
    link: '/materiais/checklist-licitante/',
    ativo: true,
  },
  {
    title: 'Planilha de controle de licitações',
    link: '/materiais/planilha-licitacoes/',
    ativo: true,
  },
]

// ── Config Supabase (preencha antes do build) ─────────────────────────────────
// URL do projeto: Supabase Dashboard > Project Settings > API > Project URL
// Anon key:       Supabase Dashboard > Project Settings > API > anon public
const SUPABASE = {
  url:     'https://hfjvwibucplyhsvnwfor.supabase.co', // ex: https://xyzxyz.supabase.co
  anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhmanZ3aWJ1Y3BseWhzdm53Zm9yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzODA4NTIsImV4cCI6MjA4Nzk1Njg1Mn0.jCBS1YnDcKuVzJSVhGiJM0kyafPMZxFi52kszTJCxZQ', // anon key publica -- pode ficar no HTML
}

// ── Materiais para download com captura de lead ───────────────────────────────
// Edite aqui para adicionar ou ajustar materiais.
const MATERIAIS = [
  {
    slug:      'checklist-licitante',
    titulo:    'Checklist do Licitante: Lei 14.133',
    subtitulo: 'Tudo que sua empresa precisa conferir antes de entrar numa licitação.',
    descricao: 'Lista completa em 8 blocos, do edital ao contrato assinado. PDF de 3 páginas para imprimir e marcar.',
    bullets: [
      'Decisão de participar e leitura do edital',
      'Habilitação jurídica, fiscal e qualificação técnica',
      'Proposta, garantia de proposta e recursos',
      'Assinatura do contrato e garantia contratual',
    ],
    arquivo:   '/materiais/checklist-do-licitante-FG.pdf',
    tipo:      'pdf',
    badge:     'PDF, 3 páginas',
    ogDesc:    'Checklist gratuito com tudo que conferir antes, durante e depois de uma licitação pela Lei 14.133. Baixe agora.',
    sitemap:   true,
  },
  {
    slug:      'planilha-licitacoes',
    titulo:    'Planilha de Controle de Licitações',
    subtitulo: 'Gerencie editais, prazos e garantias num único arquivo Excel.',
    descricao: 'Controle de editais com status, alertas de prazo, cálculo automático de garantias e aba de resumo com taxa de vitória.',
    bullets: [
      'Controle de editais com status e datas de abertura',
      'Alerta automático de prazo de entrega da proposta',
      'Cálculo automático de garantia de proposta e contratual',
      'Aba de resumo com taxa de vitória e total de garantias',
    ],
    arquivo:   '/materiais/planilha-controle-licitacoes-FG.xlsx',
    tipo:      'xlsx',
    badge:     'Excel com instruções',
    ogDesc:    'Planilha gratuita para controlar licitações, prazos e calcular o valor das garantias exigidas. Baixe agora.',
    sitemap:   true,
  },
]

// ── Validacoes ────────────────────────────────────────────────────────────────
const REQUIRED_FIELDS = ['slug', 'title', 'description', 'canonical', 'date', 'category', 'readingTime', 'author']

const MONTHS_PT = ['janeiro','fevereiro','março','abril','maio','junho',
                   'julho','agosto','setembro','outubro','novembro','dezembro']

function isoToDisplayDate(iso) {
  if (iso instanceof Date) iso = iso.toISOString().slice(0, 10)
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} de ${MONTHS_PT[m - 1]} de ${y}`
}

function isoString(iso) {
  if (iso instanceof Date) return iso.toISOString().slice(0, 10)
  return String(iso)
}

function validateFrontmatter(fm, file) {
  const errors = []
  for (const f of REQUIRED_FIELDS) {
    if (!fm[f]) errors.push(`campo obrigatorio ausente: "${f}"`)
  }
  if (!VALID_CATEGORIES.includes(fm.category || '')) {
    errors.push(`category invalida: "${fm.category}". Validas: ${VALID_CATEGORIES.join(', ')}`)
  }
  if (errors.length) throw new Error(`[blog-build] ERRO em ${file}:\n  ${errors.join('\n  ')}`)
}

function validateNoH1InBody(body, file) {
  // Um </div> a mais fecha a página antes da hora e desmonta o layout do artigo.
  const limpo = body.replace(/<(style|script)\b[\s\S]*?<\/\1>/g, '')
  const abre = (limpo.match(/<div\b/g) || []).length, fecha = (limpo.match(/<\/div>/g) || []).length
  if (abre !== fecha) throw new Error(`[blog-build] ERRO em ${file}: ${abre} <div> e ${fecha} </div>`)
  const h1Lines = body.split('\n').filter(l => /^# /.test(l))
  if (h1Lines.length) console.warn('[blog] AVISO ' + file + ': corpo tem "# " (H1). Use ## para secoes.')
}

// ── Capa SVG automatica ───────────────────────────────────────────────────────

// ── JSON-LD schemas ───────────────────────────────────────────────────────────
function buildArticleSchema(fm, ogImage) {
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'Article',
    headline: fm.title, description: fm.description,
    author: { '@type': 'Person', name: fm.author, jobTitle: 'Especialista em Seguro Garantia', url: `${BASE_URL}/`, sameAs: [LINKEDIN_FABIO], worksFor: { '@id': ORG_REF['@id'] } },
    publisher: ORG_REF,
    datePublished: isoString(fm.date), dateModified: fm.updated ? isoString(fm.updated) : isoString(fm.date),
    url: fm.canonical, image: ogImage, mainEntityOfPage: fm.canonical,
  }, null, 2)
}

function buildBreadcrumbSchema(fm) {
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Início', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog/` },
      { '@type': 'ListItem', position: 3, name: fm.title, item: fm.canonical },
    ],
  }, null, 2)
}

function buildFAQSchema(faqItems) {
  return JSON.stringify({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: faqItems.map(({ q, a }) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }, null, 2)
}

// ── Sumario (TOC) a partir dos H2 do HTML ────────────────────────────────────
function buildTOC(bodyHtml) {
  const h2matches = [...bodyHtml.matchAll(/<h2[^>]*>(.*?)<\/h2>/gi)]
  if (h2matches.length < 2) return { toc: '', bodyWithIds: bodyHtml }
  let i = 0
  const bodyWithIds = bodyHtml.replace(/<h2([^>]*)>/g, (_, attrs) =>
    `<h2${attrs} id="toc-${i++}">`
  )
  const items = h2matches.map((m, idx) => {
    const text = m[1].replace(/<[^>]+>/g, '').trim()
    return `<li><a href="#toc-${idx}" class="toc-link">${text}</a></li>`
  }).join('\n    ')
  const toc = `<details open><summary>Neste artigo</summary><ul>\n    ${items}\n  </ul></details>`
  return { toc, bodyWithIds }
}

// ── Artigos relacionados ──────────────────────────────────────────────────────
function getRelatedArticles(currentFm, allArticles) {
  const others = allArticles.filter(a => a.fm.slug !== currentFm.slug)
  const samecat = others.filter(a => a.fm.category === currentFm.category)
  const diff    = others.filter(a => a.fm.category !== currentFm.category)
  return [...samecat, ...diff]
    .sort((a, b) => isoString(b.fm.date).localeCompare(isoString(a.fm.date)))
    .slice(0, 3)
}

// ── Ferramentas compactas da sidebar ─────────────────────────────────────────
function buildSidebarTools(currentSlug) {
  const items = RICH_CONTENTS.filter(r => r.ativo && r.link !== `/blog/${currentSlug}/`)
  if (!items.length) return ''
  return `<div><h2>Ferramentas gratuitas</h2><div class="a-links">${items.map(r => `<a href="${r.link}">${r.title}</a>`).join('')}</div></div>`
}

// ── Newsletter e rodape compartilhados ────────────────────────────────────────
function buildNewsletterFooter() {
  const SB_URL = SUPABASE.url
  const SB_KEY = SUPABASE.anonKey

  return `<section class="m-fim b-news">
  <h2>Receba os novos artigos</h2>
  <div>
    <p>Novidades sobre Seguro Garantia, licitações e contratos direto no seu e-mail. Cancele quando quiser.</p>
    <form id="nl-form" novalidate>
      <div class="b-dois">
        <input type="text" name="nl_nome" id="nl-nome" placeholder="Seu nome (opcional)" aria-label="Seu nome (opcional)" autocomplete="name" class="b-in"/>
        <input type="email" name="nl_email" id="nl-email" placeholder="Seu e-mail" aria-label="Seu e-mail" autocomplete="email" required class="b-in"/>
      </div>
      <label class="b-ok"><input type="checkbox" name="nl_lgpd" id="nl-lgpd" required/>Aceito receber conteúdos da F&amp;G por e-mail</label>
      <button type="submit" class="fg-btn fg-btn--navy" id="nl-btn"><span class="fg-btn-t">Cadastrar</span>${SETA}</button>
    </form>
    <p class="nl-msg" id="nl-msg" aria-live="polite" role="status"></p>
  </div>
</section>
</main>
${RODAPE}

<script>
(function(){
  'use strict';
  var SB_URL = '${SB_URL}';
  var SB_KEY = '${SB_KEY}';
  var form   = document.getElementById('nl-form');
  if (!form || !SB_URL || SB_URL === 'COLOQUE_AQUI') return;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var email = (document.getElementById('nl-email')||{}).value||'';
    var nome  = (document.getElementById('nl-nome') ||{}).value||'';
    var lgpd  = (document.getElementById('nl-lgpd') ||{}).checked;
    email = email.trim();
    if(!email || !lgpd){var m0=document.getElementById('nl-msg');m0.textContent=email?'Marque a caixa para receber os artigos.':'Escreva o seu e-mail.';return;}
    var btn = document.getElementById('nl-btn');
    var msg = document.getElementById('nl-msg');
    btn.firstElementChild.textContent = 'Enviando...';
    btn.disabled = true;
    fetch(SB_URL + '/rest/v1/newsletter_inscritos', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'apikey':        SB_KEY,
        'Authorization': 'Bearer ' + SB_KEY,
        'Prefer':        'return=minimal'
      },
      body: JSON.stringify({
        email:  email,
        nome:   nome || null,
        origem: window.location.pathname
      })
    }).then(function(r){
      if (r.ok || r.status === 409) {
        form.style.display = 'none';
        msg.textContent    = 'Pronto, você receberá os próximos artigos.';
        msg.style.color    = '';
      } else {
        msg.textContent = 'Erro ao cadastrar. Tente novamente.';
        msg.style.color = '';
        btn.firstElementChild.textContent = 'Cadastrar';
        btn.disabled    = false;
      }
    }).catch(function(){
      msg.textContent = 'Erro de conexão. Tente novamente.';
      msg.style.color = '';
      btn.firstElementChild.textContent = 'Cadastrar';
      btn.disabled    = false;
    });
  });
})();
</script>`
}

// ── Secao de artigos relacionados ─────────────────────────────────────────────
function buildRelatedSection(related) {
  if (!related.length) return ''
  return `<section class="m-sec m-cinza">
  <h2 class="m-h2 m-h2--menor">Continue lendo</h2>
  <div class="b-grade">${related.map(a => articleCard(a)).join('')}</div>
</section>`
}

// ── Compute image paths for an article fm ────────────────────────────────────
function computeImages(fm) {
  let ogImage, cardImage
  if (fm.image && String(fm.image).trim()) {
    const imgFull = String(fm.image).startsWith('http') ? fm.image : `${BASE_URL}${fm.image}`
    ogImage = cardImage = imgFull
  } else {
    ogImage   = `${BASE_URL}${carimba(`/blog/capas/${fm.slug}.webp`)}`
    cardImage = carimba(`/blog/capas/${fm.slug}-card.webp`)
  }
  return { ogImage, cardImage }
}

// ── Render article HTML ───────────────────────────────────────────────────────
function renderArticle(parsed, allArticles, template) {
  const { fm, body, file } = parsed

  validateFrontmatter(fm, file)
  validateNoH1InBody(body, file)

  const { ogImage, cardImage } = computeImages(fm)

  // Capas agora sao fotos tratadas em public/blog/capas/ (geradas fora do build).

  // Render markdown
  const rawBodyHtml = marked.parse(body)
  const { toc, bodyWithIds } = buildTOC(rawBodyHtml)

  // Related articles
  const related = getRelatedArticles(fm, allArticles)
  const relatedSection = buildRelatedSection(related)

  // Sidebar tools
  const sidebarTools = buildSidebarTools(fm.slug)

  // Author
  const authorKey = fm.author.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  const author = AUTHORS[authorKey] || AUTHORS['fabio-lima']

  // Schemas
  const articleSchema = buildArticleSchema(fm, ogImage)
  const faqSchema = fm.faq && fm.faq.length ? buildFAQSchema(fm.faq) : null
  const schemas = [
    `  <script type="application/ld+json">\n${articleSchema}\n  </script>`,
    `  <script type="application/ld+json">\n${buildBreadcrumbSchema(fm)}\n  </script>`,
    faqSchema ? `  <script type="application/ld+json">\n${faqSchema}\n  </script>` : '',
  ].filter(Boolean).join('\n')

  const leadHtml = fm.lead ? fm.lead : ''
  const coverSrc = fm.image && String(fm.image).trim()
    ? (String(fm.image).startsWith('http') ? fm.image : fm.image)
    : carimba(`/blog/capas/${fm.slug}.webp`)

  const authorBox = `<div class="a-autor">
  <img src="${author.avatar}" alt="${author.name}" width="92" height="92" loading="lazy" />
  <div><b>${author.name}</b><p>${author.bio}</p></div>
</div>`

  const articleUrl = `${BASE_URL}/blog/${fm.slug}/`

  const html = template
    .replace(/\{\{SEO_TITLE\}\}/g,       fm.seoTitle || fm.title)
    .replace(/\{\{TITLE\}\}/g,           fm.title)
    .replace(/\{\{DESCRIPTION\}\}/g,     fm.description)
    .replace(/\{\{KEYWORDS\}\}/g,        fm.keywords || '')
    .replace(/\{\{CANONICAL\}\}/g,       fm.canonical)
    .replace(/\{\{OG_IMAGE\}\}/g,        ogImage)
    .replace(/\{\{AUTHOR_KEY\}\}/g,      authorKey)
    .replace(/\{\{SCHEMA_JSON_LD\}\}/g,  schemas)
    .replace(/\{\{BREADCRUMB_TITLE\}\}/g,fm.title.length > 48 ? fm.title.slice(0, 48) + '...' : fm.title)
    .replace(/\{\{CATEGORY\}\}/g,        fm.category)
    .replace(/\{\{H1\}\}/g,              fm.title)
    .replace(/\{\{LEAD\}\}/g,            leadHtml)
    .replace(/\{\{DATE_DISPLAY\}\}/g,    isoToDisplayDate(fm.date))
    .replace(/\{\{READING_TIME\}\}/g,    String(fm.readingTime))
    .replace(/\{\{AUTHOR\}\}/g,          author.name)
    .replace(/\{\{COVER_SRC\}\}/g,       coverSrc)
    .replace(/\{\{TOC\}\}/g,             toc)
    .replace(/\{\{BODY\}\}/g,            () => bodyWithIds.replace(/'Source Serif 4',Georgia,serif/g, 'inherit'))
    .replace(/\{\{CTA_TITULO\}\}/g,      fm.cta_titulo || 'Precisa de Seguro Garantia?')
    .replace(/\{\{CTA_TEXTO\}\}/g,       fm.cta_texto  || 'Me chame no WhatsApp e conte o que você precisa garantir.')
    .replace(/\{\{CTA_BOTOES\}\}/g,      ctaBotoes(fm))
    .replace(/\{\{MODALIDADE_LINK\}\}/g, linkModalidade(fm))
    .replace(/\{\{SIDEBAR_CTA_BOTOES\}\}/g, sidebarCtaBotoes(fm))
    .replace(/\{\{WA_URL\}\}/g,          WA_URL)
    .replace(/\{\{SIDEBAR_CTA_TITULO\}\}/g, SIDEBAR_CTA.titulo)
    .replace(/\{\{SIDEBAR_CTA_SUB\}\}/g,    SIDEBAR_CTA.subtitulo)
    .replace(/\{\{SIDEBAR_TOOLS\}\}/g,      sidebarTools)
    .replace(/\{\{AUTHOR_BOX\}\}/g,         authorBox)
    .replace(/\{\{RELATED_ARTICLES\}\}/g,   relatedSection)
    .replace(/\{\{NEWSLETTER_FOOTER\}\}/g,  () => buildNewsletterFooter())
    .replace(/\{\{ARTICLE_URL\}\}/g,        articleUrl)
    .replace(/\{\{HEAD_CASCA\}\}/g,         () => HEAD_CASCA + `\n  <link rel="stylesheet" href="${carimba('/blog/blog.css')}" />`)
    .replace(/\{\{TOPO\}\}/g,               () => topo(true))

  return { slug: fm.slug, html, fm, ogImage, cardImage }
}

// ── Card de artigo para a listagem ────────────────────────────────────────────
function searchText(fm) {
  return [fm.title, fm.description, fm.category, fm.keywords, fm.lead]
    .filter(Boolean).join(' ')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function articleCard(a, hidden) {
  return `
<article class="card" data-cat="${a.fm.category}" data-search="${searchText(a.fm)}"${hidden ? ' data-hidden="true"' : ''}>
  <a href="/blog/${a.fm.slug}/">
    <span class="b-foto"><img src="${a.cardImage}" alt="" loading="lazy" width="760" height="428"/></span>
    <span class="b-cat">${a.fm.category}</span>
    <h3 class="b-t">${a.fm.title}</h3>
    <p class="b-m">${isoToDisplayDate(a.fm.date)}, ${a.fm.readingTime} min de leitura</p>
  </a>
</article>`
}

// ── Nova listagem do blog ─────────────────────────────────────────────────────
function buildBlogListing(articles) {
  articles.sort((a, b) => isoString(b.fm.date).localeCompare(isoString(a.fm.date)))

  let featuredList = articles.filter(a => a.fm.featured === true).slice(0, 3)
  if (featuredList.length < 3) {
    const ids = new Set(featuredList.map(a => a.slug))
    const extra = articles.filter(a => !ids.has(a.slug)).slice(0, 3 - featuredList.length)
    featuredList = [...featuredList, ...extra]
  }
  const [f1, f2, f3] = featuredList

  const destaque = (a, g) => a ? `
<article class="${g ? 'g' : ''}"><a href="/blog/${a.fm.slug}/">
  <span class="b-foto"><img src="${g ? computeImages(a.fm).ogImage.replace(BASE_URL, '') : a.cardImage}" alt="" width="1000" height="563"${g ? '' : ' loading="lazy"'}/></span>
  <span class="b-cat">${a.fm.category}</span>
  <h3 class="b-t">${a.fm.title}</h3>
  ${g ? `<p class="b-d">${a.fm.description}</p>` : ''}
  <p class="b-m">${isoToDisplayDate(a.fm.date)}, ${a.fm.readingTime} min de leitura</p>
</a></article>` : ''

  const presentCats = [...new Set(articles.map(a => a.fm.category))]
  const catButtons  = presentCats.map(c => `<button class="cat-btn" data-cat="${c}">${c}</button>`).join('\n        ')
  const materiais = RICH_CONTENTS.filter(r => r.ativo !== false).map(r => `<li><a href="${r.link}"><span>${r.title}</span>${SETA_G}</a></li>`).join('')

  const cardItems = articles.map((a, i) => articleCard(a, i >= 9)).join('\n')
  const hasMore   = articles.length > 9

  const newsletterFooter = buildNewsletterFooter()

  return `<!DOCTYPE html>
<html lang="pt-br">
<head>
  <title>Blog | Seguro Garantia, Licitações e Lei 14.133 | F&amp;G</title>
  <meta name="description" content="Artigos e guias sobre Seguro Garantia para empresas em licitações, contratos públicos e processos judiciais. Conteúdo da F&amp;G Corretora." />
  <link rel="canonical" href="https://fegsegurogarantia.com.br/blog/" />
  <meta property="og:title" content="Blog F&amp;G | Seguro Garantia" />
  <meta property="og:description" content="Artigos e guias sobre Seguro Garantia para licitações e contratos públicos." />
  <meta property="og:url" content="https://fegsegurogarantia.com.br/blog/" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="https://fegsegurogarantia.com.br/og/capa/home.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="F&amp;G Seguro Garantia" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="https://fegsegurogarantia.com.br/og/capa/home.jpg" />
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${HEAD_CASCA}
  <link rel="stylesheet" href="${carimba('/blog/blog.css')}" />
</head>
<body>
${topo(true)}
<main>
<section class="b-topo">
  <picture><source media="(max-width:1000px)" srcset="${carimba('/blog/capa-fabio-celular.webp')}" width="840" height="980"/><img src="${carimba('/blog/capa-fabio.webp')}" alt="Fábio Lima, fundador da F&amp;G Seguro Garantia" width="2020" height="1235" fetchpriority="high"/></picture>
  <div>
    <h1>Blog F&amp;G</h1>
    <p>Tudo sobre Seguro Garantia para empresas usarem seu capital de forma inteligente.</p>
    <div class="b-busca"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M14 14l4 4"/></svg><input type="search" id="blog-search-input" placeholder="Buscar artigos" aria-label="Buscar artigos" autocomplete="off"/></div>
  </div>
</section>
<section class="m-sec b-some">
  <h2 class="m-h2 m-h2--menor">Destaques</h2>
  <div class="b-dest">${destaque(f1, true)}<div class="b-lados">${destaque(f2)}${destaque(f3)}</div></div>
</section>
<section class="m-sec m-cinza b-some">
  <h2 class="m-h2">Ferramentas e materiais gratuitos</h2>
  <ul class="m-ler">${materiais}</ul>
</section>
<section class="m-sec">
  <h2 class="m-h2">Todos os artigos</h2>
  <div class="b-chips" id="cat-filter">
    <button class="cat-btn active" data-cat="all">Todos</button>
    ${catButtons}
  </div>
  <div class="b-grade" id="articles-grid">${cardItems}</div>
  <div class="search-empty" id="search-empty" hidden>
    <p>Nenhum artigo encontrado para "<span id="search-empty-q"></span>". Tem uma dúvida específica? <a href="${WA_URL}" target="_blank" rel="noopener">Me chame no WhatsApp</a>.</p>
  </div>
  ${hasMore ? `<div class="b-mais"><button class="fg-btn fg-btn--contorno" id="load-more-btn"><span class="fg-btn-t">Carregar mais artigos</span>${SETA}</button></div>` : ''}
</section>
${newsletterFooter}
<script>
(function(){
  'use strict';
  var grid=document.getElementById('articles-grid');
  var loadBtn=document.getElementById('load-more-btn');
  var catFilter=document.getElementById('cat-filter');
  var searchInput=document.getElementById('blog-search-input');
  var allCards=Array.from(grid?grid.querySelectorAll('.card'):[]);
  var PAGE_SIZE=9;
  var visibleHidden=[];
  var emptyBox=document.getElementById('search-empty');
  var emptyQ=document.getElementById('search-empty-q');
  function norm(t){return (t||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().trim();}
  function applyFilters(){
    var activeCat=catFilter?(catFilter.querySelector('.cat-btn.active')||{}).dataset.cat||'all':'all';
    var raw=searchInput?searchInput.value.trim():'';
    var terms=norm(raw).split(/\\s+/).filter(Boolean);
    document.body.classList.toggle('is-searching',terms.length>0);
    var shown=0;visibleHidden=[];
    allCards.forEach(function(card){
      var matchCat=activeCat==='all'||card.dataset.cat===activeCat;
      var hay=card.dataset.search||norm(card.textContent);
      var matchQ=terms.every(function(t){return hay.indexOf(t)!==-1;});
      if(matchCat&&matchQ){shown++;if(shown<=PAGE_SIZE){card.style.display='';}else{card.style.display='none';visibleHidden.push(card);}}else{card.style.display='none';}
    });
    if(loadBtn)loadBtn.parentElement.style.display=visibleHidden.length?'':'none';
    if(emptyBox){emptyBox.hidden=!(terms.length&&shown===0);if(emptyQ)emptyQ.textContent=raw;}
  }
  allCards.forEach(function(card){if(card.dataset.hidden)card.style.display='none';});
  if(catFilter)catFilter.addEventListener('click',function(e){if(!e.target.classList.contains('cat-btn'))return;catFilter.querySelectorAll('.cat-btn').forEach(function(b){b.classList.remove('active');});e.target.classList.add('active');applyFilters();});
  if(searchInput)searchInput.addEventListener('input',applyFilters);
  if(loadBtn)loadBtn.addEventListener('click',function(){var toShow=visibleHidden.splice(0,PAGE_SIZE);toShow.forEach(function(c){c.style.display='';});if(visibleHidden.length===0)loadBtn.parentElement.style.display='none';});
  applyFilters();
})();
</script>
</body>
</html>`
}

// ── Update sitemap ────────────────────────────────────────────────────────────
function updateSitemapWithArticles(slugs) {
  if (!existsSync(SITEMAP)) return
  let sitemap = readFileSync(SITEMAP, 'utf-8')
  let added = 0
  for (const slug of slugs) {
    const url = `${BASE_URL}/blog/${slug}/`
    if (!sitemap.includes(`<loc>${url}</loc>`)) {
      sitemap = sitemap.replace('</urlset>', `  <url><loc>${url}</loc><changefreq>monthly</changefreq><priority>0.7</priority></url>\n</urlset>`)
      added++
    }
  }
  writeFileSync(SITEMAP, sitemap)
  if (added) console.log(`✅ sitemap.xml +${added} artigo(s) do blog (MD)`)
}

// ── Main ──────────────────────────────────────────────────────────────────────
// ── Paginas de materiais com captura de lead ──────────────────────────────────
function buildMaterialPage(mat) {
  const SB_URL = SUPABASE.url
  const SB_KEY = SUPABASE.anonKey
  const BASE_URL = 'https://fegsegurogarantia.com.br'
  const canonical = `${BASE_URL}/materiais/${mat.slug}/`
  const WA_URL    = 'https://wa.me/5515998618659?text=Ol%C3%A1%2C%20gostaria%20de%20uma%20cota%C3%A7%C3%A3o%20de%20Seguro%20Garantia.'

  const bullets = mat.bullets.map(b => `<li>${b}</li>`).join('\n        ')

  const newsletterFooter = buildNewsletterFooter()

  return `<!DOCTYPE html>
<html lang="pt-br">
<head>
  <title>${mat.titulo} | F&amp;G Seguro Garantia</title>
  <meta name="description" content="${mat.ogDesc}" />
  <link rel="canonical" href="${canonical}" />
  <meta property="og:title"       content="${mat.titulo} | F&amp;G" />
  <meta property="og:description" content="${mat.ogDesc}" />
  <meta property="og:url"         content="${canonical}" />
  <meta property="og:type"        content="website" />
  <meta property="og:image"       content="${BASE_URL}/og/capa/${mat.slug}.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  ${HEAD_CASCA}
  <link rel="stylesheet" href="${carimba('/blog/blog.css')}" />
</head>
<body>
${topo(false)}
<main>
<section class="m-sec m-pagina m-dupla">
  <div>
    <h1 class="m-h2 m-h1">${mat.titulo}</h1>
    <p class="m-intro">${mat.subtitulo} ${mat.descricao}</p>
    <ul class="m-lista">
        ${bullets}
    </ul>
  </div>
  <div class="b-baixar">
    <h2 class="m-h2 m-h2--menor">Baixe de graça</h2>
    <p class="m-intro">${mat.badge}</p>
    <form id="mat-form" novalidate>
      <input type="text"  name="mat_nome"    id="mat-nome"    placeholder="Seu nome" aria-label="Seu nome" class="b-in" required autocomplete="name"/>
      <input type="email" name="mat_email"   id="mat-email"   placeholder="Seu e-mail" aria-label="Seu e-mail" class="b-in" required autocomplete="email"/>
      <input type="text"  name="mat_empresa" id="mat-empresa" placeholder="Empresa (opcional)" aria-label="Empresa (opcional)" class="b-in" autocomplete="organization"/>
      <label class="b-ok"><input type="checkbox" name="mat_lgpd" id="mat-lgpd" required/>Aceito que a F&amp;G entre em contato por e-mail (LGPD)</label>
      <button type="submit" class="fg-btn fg-btn--navy" id="mat-btn"><span class="fg-btn-t">Baixar material</span>${SETA}</button>
    </form>
    <p class="mat-msg" id="mat-msg" aria-live="polite" role="status"></p>
    <div class="mat-success" id="mat-success">
      <p>Pronto, o download já começou.</p>
      <a href="${mat.arquivo}" class="fg-btn fg-btn--navy" id="mat-dl" rel="nofollow" download><span class="fg-btn-t">Baixar de novo</span>${SETA}</a>
    </div>
  </div>
</section>

${newsletterFooter}

<script>
(function(){
  'use strict';
  var SB_URL   = '${SB_URL}';
  var SB_KEY   = '${SB_KEY}';
  var ARQUIVO  = '${mat.arquivo}';
  var MATERIAL = '${mat.slug}';
  var form     = document.getElementById('mat-form');
  if (!form) return;

  function showDownload(auto) {
    form.style.display     = 'none';
    document.getElementById('mat-success').style.display = 'block';
    if (auto) {
      var a = document.createElement('a');
      a.href     = ARQUIVO;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();
    var nome    = (document.getElementById('mat-nome')   ||{}).value||'';
    var email   = (document.getElementById('mat-email')  ||{}).value||'';
    var empresa = (document.getElementById('mat-empresa')||{}).value||'';
    var lgpd    = (document.getElementById('mat-lgpd')   ||{}).checked;
    nome  = nome.trim(); email = email.trim();
    if (!nome || !email || !lgpd) { document.getElementById('mat-msg').textContent = !nome || !email ? 'Preencha seu nome e seu e-mail.' : 'Marque a caixa para liberar o download.'; return; }
    var btn = document.getElementById('mat-btn');
    var msg = document.getElementById('mat-msg');
    btn.firstElementChild.textContent = 'Enviando...';
    btn.disabled    = true;
    if (!SB_URL || SB_URL === 'COLOQUE_AQUI') {
      // Supabase nao configurado: libera download diretamente
      showDownload(true);
      return;
    }
    fetch(SB_URL + '/rest/v1/leads_materiais', {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'apikey':        SB_KEY,
        'Authorization': 'Bearer ' + SB_KEY,
        'Prefer':        'return=minimal'
      },
      body: JSON.stringify({
        nome:     nome,
        email:    email,
        empresa:  empresa || null,
        material: MATERIAL,
        origem:   window.location.pathname
      })
    }).then(function(r){
      if (r.ok || r.status === 409) {
        showDownload(true);
      } else {
        msg.textContent = 'Erro ao registrar. Tente novamente.';
        msg.style.color = '';
        btn.firstElementChild.textContent = 'Baixar material';
        btn.disabled    = false;
        // Oferece link direto mesmo com erro
        var dl = document.createElement('a');
        dl.href      = ARQUIVO;
        dl.download  = '';
        dl.className = 'mat-dl-anyway';
        dl.textContent = 'Baixar mesmo assim';
        msg.after(dl);
      }
    }).catch(function(){
      msg.textContent = 'Erro de conexão.';
      msg.style.color = '';
      btn.firstElementChild.textContent = 'Baixar material';
      btn.disabled    = false;
      var dl = document.createElement('a');
      dl.href      = ARQUIVO;
      dl.download  = '';
      dl.className = 'mat-dl-anyway';
      dl.textContent = 'Baixar mesmo assim';
      msg.after(dl);
    });
  });
})();
</script>

</body>
</html>`
}

export function buildMaterialPages(distRoot, sitemapPath) {
  const BASE_URL = 'https://fegsegurogarantia.com.br'
  let sitemapAdded = 0
  for (const mat of MATERIAIS) {
    const outDir = join(distRoot, 'materiais', mat.slug)
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'index.html'), buildMaterialPage(mat))
    console.log(`✅ /materiais/${mat.slug}/`)
    if (mat.sitemap && existsSync(sitemapPath)) {
      let sm = readFileSync(sitemapPath, 'utf-8')
      const url = `${BASE_URL}/materiais/${mat.slug}/`
      if (!sm.includes(`<loc>${url}</loc>`)) {
        sm = sm.replace('</urlset>', `  <url><loc>${url}</loc><changefreq>monthly</changefreq><priority>0.6</priority></url>\n</urlset>`)
        writeFileSync(sitemapPath, sm)
        sitemapAdded++
      }
    }
  }
  if (sitemapAdded) console.log(`✅ sitemap.xml +${sitemapAdded} pagina(s) de materiais`)
}

export function buildBlogFromMarkdown() {
  if (!existsSync(CONTENT)) { console.log('ℹ️  content/blog/ nao encontrado, pulando'); return }

  const mdFiles = readdirSync(CONTENT).filter(f => f.endsWith('.md') && !f.startsWith('modelo'))
  if (!mdFiles.length) { console.log('ℹ️  Nenhum .md em content/blog/'); return }

  const TEMPLATE = readFileSync(join(__dirname, 'blog-template.html'), 'utf-8')

  // Pass 1: parse all frontmatters + compute images
  const allParsed = mdFiles.map(file => {
    const raw = readFileSync(join(CONTENT, file), 'utf-8')
    let parsed
    try { parsed = matter(raw) } catch (e) { throw new Error(`[blog-build] ERRO em ${file}: ${e.message}`) }
    const { ogImage, cardImage } = computeImages(parsed.data)
    return { file, fm: parsed.data, body: parsed.content.trim(), ogImage, cardImage }
  })

  // Pass 2: render each article with related articles context
  const articles = []
  for (const parsed of allParsed) {
    const result = renderArticle(parsed, allParsed, TEMPLATE)
    const outDir = join(DIST_BLOG, result.slug)
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'index.html'), result.html)
    console.log(`✅ /blog/${result.slug}/ (MD)`)
    articles.push(result)
  }

  const listingHtml = buildBlogListing(articles)
  mkdirSync(DIST_BLOG, { recursive: true })
  writeFileSync(join(DIST_BLOG, 'index.html'), listingHtml)
  console.log(`✅ /blog/ listagem com ${articles.length} artigos`)

  updateSitemapWithArticles(articles.map(a => a.slug))
}

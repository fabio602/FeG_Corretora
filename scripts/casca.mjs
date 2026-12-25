/**
 * casca.mjs: menu, rodapé e botão do WhatsApp das páginas estáticas (blog e materiais).
 * O HTML vem do snapshot do React (legacy/prerender/perguntas-frequentes.html) e o CSS do
 * bundle, então menu e rodapé ficam sempre iguais aos das outras páginas do site.
 */
import { readFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const LEGACY = join(dirname(fileURLToPath(import.meta.url)), '..', 'legacy')
const snap = readFileSync(join(LEGACY, 'prerender', 'perguntas-frequentes.html'), 'utf-8')
const css = readdirSync(join(LEGACY, 'assets')).find(f => f.endsWith('.css'))
const corta = (de, ate) => {
  const i = snap.indexOf(de), j = snap.indexOf(ate, i)
  if (i < 0 || j < 0) throw new Error(`casca.mjs: não achei ${de} ... ${ate} no snapshot`)
  return snap.slice(i, j)
}

export const HEAD_CASCA = `<meta name="theme-color" content="#1A2733" />
  <link rel="icon" type="image/x-icon" href="/favicon.ico" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="preload" href="/fonts/geist-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="preload" href="/fonts/geist-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin />
  <link rel="stylesheet" href="/assets/${css}" />`

/** foto: true quando a página abre com capa escura (menu transparente até rolar). */
export const topo = (foto) => corta('<header', '<main').replace('class="fg-nav "', `class="fg-nav${foto ? ' fg-nav--foto' : ''}"${foto ? ' data-foto' : ''}`)

export const RODAPE = snap.slice(snap.indexOf('<footer')) + `
<script>
(function(){
  var h=document.querySelector('.fg-nav'),d=document.getElementById('mobile-drawer'),b=h.querySelector('.fg-nav-burger'),x=d.querySelector('button');
  if(h.hasAttribute('data-foto')){var r=function(){h.classList.toggle('fg-nav--foto',scrollY<=20)};r();addEventListener('scroll',r,{passive:true})}
  function abre(v){d.classList.toggle('translate-x-full',!v);d.classList.toggle('translate-x-0',v);d.inert=!v;d.setAttribute('aria-hidden',!v);b.setAttribute('aria-expanded',v);document.body.style.overflow=v?'hidden':'';(v?x:b).focus()}
  b.onclick=function(){abre(true)};x.onclick=function(){abre(false)};
  addEventListener('keydown',function(e){if(e.key==='Escape'){if(!d.inert)abre(false);l.classList.remove('on')}});
  d.addEventListener('click',function(e){if(e.target.closest('a')){document.body.style.overflow='';abre(false)}});
  var m=d.querySelector('[aria-controls="mobile-modalities"]'),p=document.getElementById('mobile-modalities');
  m.onclick=function(){var v=m.getAttribute('aria-expanded')!=='true';m.setAttribute('aria-expanded',v);p.classList.toggle('max-h-0',!v);p.classList.toggle('max-h-[60rem]',v)};
  var g=h.querySelector('.fg-nav-login'),l=document.getElementById('menu-portais'),t;
  function lg(v){clearTimeout(t);t=setTimeout(function(){l.classList.toggle('on',v);l.querySelectorAll('a').forEach(function(a){a.tabIndex=v?0:-1})},v?0:180)}
  g.onmouseenter=function(){lg(true)};g.onmouseleave=function(){lg(false)};g.addEventListener('focusin',function(){lg(true)});g.addEventListener('focusout',function(){lg(false)});
  var c=document.querySelector('.fg-rod-base button');if(c)c.onclick=function(){if(window.fgCookiePreferencias)window.fgCookiePreferencias()};
})();
</script>`

export const SETA = '<span class="fg-btn-a"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5"/></svg></span>'
export const SETA_G = '<svg width="26" height="26" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5"/></svg>'

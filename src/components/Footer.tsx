import { routePath } from '../data/routes'
import LogoHorizontal from './icons/LogoHorizontal'
import { Link } from 'react-router-dom'
import { WA_URL } from '../data/content'
import { MODALIDADES } from '../data/content'

/** Sob o título "Seguro Garantia" o nome não precisa repetir o prefixo:
 *  "Seguro Garantia de Execução de Contrato" vira "Execução de Contrato". */
function nomeCurto(titulo: string) {
  const s = titulo.replace(/^Seguro Garantia\s+(de\s+|para\s+)?/i, '')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default function Footer() {
  const preferencias = () => {
    const abrir = (window as unknown as { fgCookiePreferencias?: () => void }).fgCookiePreferencias
    if (abrir) abrir()
  }
  return (
    <footer className="fg-rod">
      <div className="container">
        <div className="fg-rod-topo">
          <div className="fg-rod-marca">
            <LogoHorizontal className="h-11 w-auto text-[#EAC8AC]" />
            <p>
              Corretora especializada em Seguro Garantia, registrada na SUSEP. Emissão em até 2 horas após o recebimento dos documentos, sujeita à análise da seguradora. Atendemos todo o Brasil.
            </p>
          </div>

          <nav aria-labelledby="rod-modalidades">
            <h3 id="rod-modalidades" className="fg-rod-t">Seguro Garantia</h3>
            <ul className="fg-rod-lista fg-rod-duas">
              {MODALIDADES.map(m => (
                <li key={m.slug}><Link to={routePath(m.slug)} title={m.title}>{nomeCurto(m.title)}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="rod-site">
            <h3 id="rod-site" className="fg-rod-t">Site</h3>
            <ul className="fg-rod-lista">
              <li><Link to="/">Início</Link></li>
              <li><Link to={routePath('/perguntas-frequentes')}>Perguntas frequentes</Link></li>
              <li><Link to={routePath('/blog')}>Blog</Link></li>
              <li><Link to={routePath('/area-do-cliente')}>Fazer login</Link></li>
            </ul>
          </nav>

          <div>
            <h3 className="fg-rod-t">Contato</h3>
            <ul className="fg-rod-lista">
              <li>
                <a href={WA_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  (15) 99861-8659
                </a>
              </li>
              <li><a href="mailto:fabio@fegsegurogarantia.com.br">fabio@fegsegurogarantia.com.br</a></li>
              <li>Boituva, SP</li>
            </ul>
            <div className="fg-rod-redes">
              <a href="https://www.instagram.com/fgsegurogarantia" target="_blank" rel="noopener noreferrer" aria-label="Instagram da F&G">
                <span className="sr-only">Instagram da F&G</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>
              </a>
              <a href="https://www.linkedin.com/in/fabio-lima-30161327/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn do Fábio Lima">
                <span className="sr-only">LinkedIn do Fábio Lima</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="9" width="4" height="12"/><circle cx="5" cy="5" r="2.2"/><path d="M10 9h3.8v1.7c.6-1.1 2-2 3.9-2 3.3 0 4.3 2 4.3 5.2V21h-4v-6.3c0-1.5-.5-2.5-1.9-2.5s-2.1 1-2.1 2.5V21h-4z"/></svg>
              </a>
            </div>
          </div>
        </div>

        {/* data-fgck-foot avisa o cookies.js que os links de privacidade já estão aqui. */}
        <div className="fg-rod-base" data-fgck-foot>
          <p>© {new Date().getFullYear()} F&G Corretora de Seguros</p>
          <p>CNPJ 56.123.874/0001-90</p>
          <p>SUSEP 242160653</p>
          <a href="/politica-de-privacidade/">Política de Privacidade e Cookies</a>
          <button type="button" onClick={preferencias}>Preferências de cookies</button>
        </div>
      </div>
    </footer>
  )
}

import { useEffect } from 'react'

/** A home é uma página própria, fora do React (legacy/index.html). Se a navegação
 *  interna cair em "/" ou numa rota inexistente, carrega a página de verdade. */
export default function Home() {
  useEffect(() => {
    if (import.meta.env.DEV) return
    if (window.location.pathname === '/') window.location.reload()
    else window.location.replace('/')
  }, [])
  return <div className="min-h-screen" />
}

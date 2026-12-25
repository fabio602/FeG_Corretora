"""Imagens de compartilhamento (WhatsApp, LinkedIn) da home, das modalidades e dos materiais.

Uso, na raiz do projeto:  python3 scripts/og/gerar.py   (precisa do playwright)
Saída: public/og/capa/<nome>.jpg, 1200x630. O WhatsApp guarda a imagem pelo endereço:
se mudar o desenho, mude a PASTA aqui, em seo-routes.json, legacy/index.html e schema-org.mjs.
Não escrever prazo nem quantidade de seguradoras: o prazo muda por modalidade.
"""
import base64, pathlib
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parents[2]
H = R / 'public' / 'home'
PASTA = R / 'public' / 'og' / 'capa'
CAPAS = {
    'home': ('licitante', 'Seguro Garantia', 'para licitações, contratos e processos', 'Corretora dedicada ao Seguro Garantia em todo o Brasil.'),
    'seguro-garantia-licitante': ('licitante', 'Seguro Garantia', 'Licitante', 'Participe da licitação sem deixar dinheiro em caução.'),
    'seguro-garantia-execucao-contrato': ('contrato-galpao', 'Seguro Garantia de', 'Execução de Contrato', 'Para assinar o contrato que pede garantia.'),
    'seguro-garantia-judicial': ('judicial', 'Seguro Garantia', 'Judicial', 'Substitui o depósito ou a penhora no processo.'),
    'seguro-garantia-judicial-trabalhista': ('judicial-trabalhista', 'Seguro Garantia', 'Judicial Trabalhista', 'Substitui o depósito recursal na Justiça do Trabalho.'),
    'seguro-garantia-locaticia': ('locaticia', 'Garantia', 'Locatícia', 'Alugue o ponto comercial sem fiador nem caução.'),
    'seguro-garantia-energia': ('energia', 'Seguro Garantia para', 'Compra e Venda de Energia', 'Para comprar e vender energia no mercado livre.'),
    'seguro-garantia-adicional': ('adicional', 'Seguro Garantia', 'Adicional', 'Para proposta abaixo de 85% do valor orçado.'),
    'seguro-garantia-adiantamento-pagamento': ('adiantamento-pagamento', 'Seguro Garantia de', 'Adiantamento de Pagamento', 'Receba antes para começar o contrato.'),
    'seguro-garantia-aduaneiro': ('aduaneiro', 'Seguro Garantia', 'Aduaneiro', 'Garante os tributos que ficaram suspensos na aduana.'),
    'seguro-garantia-loteamento': ('loteamento', 'Seguro Garantia de', 'Loteamento', 'Garante à prefeitura as obras de infraestrutura.'),
    'seguro-garantia-trabalhista-previdenciario': ('trabalhista-previdenciario', 'Obrigações', 'Trabalhistas e Previdenciárias', 'Entra junto com a garantia de execução do contrato.'),
    'seguro-garantia-cartorios': ('cartorios-arquivo', 'Seguro Garantia para', 'Cartórios', 'Garantia de solvência trabalhista para serventias.'),
    'checklist-licitante': ('licitante', 'Checklist', 'do licitante', 'O que conferir em cada etapa da licitação. PDF gratuito.'),
    'planilha-licitacoes': ('contrato-galpao', 'Planilha de controle', 'de licitações', 'Editais, prazos e garantias num só arquivo. Excel gratuito.'),
}
uri = lambda p, t: f'data:{t};base64,' + base64.b64encode(p.read_bytes()).decode()
fontes = ''.join(f"@font-face{{font-family:Geist;font-weight:{w};src:url({uri(R/'public'/'fonts'/f'geist-latin-{w}-normal.woff2','font/woff2')})}}" for w in (300, 400))
logo = uri(H / 'fg-logo-horizontal-bege.svg', 'image/svg+xml')
CSS = fontes + '''*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;position:relative;overflow:hidden;font-family:Geist;color:#fff;background:#1A2733}
.f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.v{position:absolute;inset:0;background:linear-gradient(90deg,rgba(16,25,34,.72),rgba(16,25,34,.12) 80%),linear-gradient(180deg,rgba(16,25,34,.42),rgba(16,25,34,.28) 30%,rgba(16,25,34,.88))}
.l{position:absolute;left:58px;top:50px;height:84px}
.t{position:absolute;left:60px;right:60px;bottom:52px}
h1{font-weight:300;font-size:98px;line-height:1;letter-spacing:-.05em;text-wrap:balance}h1 span{display:block;color:#EAC8AC}
p{margin-top:26px;font-size:32px;line-height:1.25;letter-spacing:-.01em}'''

PASTA.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    g = b.new_page(viewport={'width': 1200, 'height': 630})
    for nome, (foto, a, c, frase) in CAPAS.items():
        g.set_content(f'<meta charset=utf-8><style>{CSS}</style><img class=f src="{uri(H/f"{foto}.webp","image/webp")}"><div class=v></div><img class=l src="{logo}"><div class=t><h1>{a}<span>{c}</span></h1><p>{frase}</p></div>')
        g.evaluate('document.fonts.ready')
        g.wait_for_timeout(250)
        g.screenshot(path=str(PASTA / f'{nome}.jpg'), type='jpeg', quality=82)
    b.close()
print(len(CAPAS), 'imagens em', PASTA.relative_to(R))

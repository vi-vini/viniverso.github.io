# Auditoria de segurança — viniverso.github.io

Última atualização: 29/11/2026. Branch das correções: `seguranca` (a partir de `main` em `c8ebbe3`).
Escopo: este repositório (site publicado no GitHub Pages) e todas as branches remotas: `main`, `normais`, `escultura-visual`, `metaverso`, `lab-gpt`, `gpt/escultura-cav` e `fury-pecas`, além da branch local `leviathan-vc`.
Fora do escopo: o projeto Unity do laboratório (`Metaverso_4`), os artefatos do Claude e as contas do GitHub, WhatsApp e banco.

> Este relatório não declara o site invulnerável. Ausência de evidência não é ausência de falha.

## Estado para retomar o trabalho

| Etapa | Situação |
|---|---|
| Inventário da superfície de ataque | feito |
| Os 14 pontos e a lista complementar | feitos (veja as tabelas) |
| Correções da branch `seguranca` | feitas e com commit local, sem envio ao GitHub |
| Teste automático `tests/seguranca.mjs` | passa na `seguranca` e na `leviathan-vc` mesclada; falha em 13 itens na `main` original |
| Revisão independente | veja o fim do arquivo |
| Pendências | seção "Problemas pendentes e riscos residuais" |

Para rodar os testes (na raiz do repositório):

```
npm i -D playwright@1 && npx playwright install chromium
node tests/seguranca.mjs
```

Opcional, sem rede para o CDN: `NPM_LOCAL=/caminho/node_modules`, com `three`, `three-gpu-pathtracer` e `three-mesh-bvh`. `MODELOS=fury,leviathan` escolhe os modelos (o primeiro também testa o ray tracing).

## 1. Inventário da superfície de ataque

- **Hospedagem:** GitHub Pages (`vi-vini.github.io/viniverso.github.io`). Arquivos estáticos, sem servidor, banco de dados, login ou API própria. O repositório é público, então **tudo o que está nele é publicado**.
- **Página principal (`index.html`):**
  - **Loja:** catálogo fixo no código. O carrinho fica no `localStorage` do visitante e o pedido segue como texto para o WhatsApp (`wa.me`). O pagamento é por Pix, combinado e confirmado à mão.
  - **Contato:** formulário que só abre o WhatsApp, sem envio a servidor.
  - **Visualizador 3D e imersivo:** three.js 0.170.0, three-gpu-pathtracer 0.0.23 e three-mesh-bvh 0.8.3, todos via jsDelivr. Os modelos `.glb.wasm` e o módulo `modelos/fury-efeitos.js` vêm do próprio site.
  - **Página de QR codes (`#qr-codes`):** só dados públicos.
  - **Galeria e gameplay:** vídeos e imagens do próprio site, com link externo para o YouTube.
  - **Entradas controláveis por terceiros:** o `location.hash` (links compartilhados) e o `localStorage` (`cart`, `siteUrl`). A origem `vi-vini.github.io` é compartilhada por todos os sites do GitHub Pages da conta.
  - **Fontes:** Google Fonts.
- **Jogo (`quatro-momentos/`):** entradas são os parâmetros `?q=`, `?hq=` e `?dbg=` (validados por regex) e o `localStorage` `qm.qual` (só comparado). Busca apenas arquivos do próprio site.
- **Branch `metaverso`:** página `metaverso/` que carregará uma build WebGL do Unity (ainda sem os arquivos). As mensagens são escritas por `textContent`.
- **Branch `lab-gpt`:** workflow `.github/workflows/bancada-lab.yml`, bancada em Node (`bench/`) e `lab/`.
- **Configuração do GitHub (lida pela API):**
  - repositório público;
  - *secret scanning* e *push protection* ativados;
  - *ruleset* na `main` que proíbe exclusão e *force push* e exige PR, sem ninguém liberado para contornar;
  - Dependabot desativado.

## 2. Os 14 pontos

| # | Ponto | Resultado | Severidade |
|---|---|---|---|
| 01 | Rotas administrativas | NOT APPLICABLE. Não há painel nem rota privada. A página `#qr-codes` só mostra dados públicos. A administração real é a conta do GitHub. | — |
| 02 | IDOR / BOLA | NOT APPLICABLE. Não há recursos por usuário no servidor. | — |
| 03 | Chaves de API | Nenhuma chave no código, nos bundles ou no histórico (busca por padrões de AWS, Google, GitHub, Slack, OpenAI, Anthropic, chaves privadas, senhas e *webhooks*). | — |
| 04 | Manipulação de preços | O total do pedido é calculado no navegador e vai como texto editável para o WhatsApp. Sem servidor, não há como validar automaticamente. Risco aceito por processo: o vendedor recalcula pelo catálogo antes de cobrar. | LOW (BLOCKED para validação no servidor) |
| 05 | Pedidos fraudulentos | NOT APPLICABLE tecnicamente: não há criação de pedido, estoque nem sessão. Pedidos falsos ou spam no WhatsApp são risco de processo. | INFORMATIONAL |
| 06 | Pagamentos falsificados | NOT APPLICABLE tecnicamente: o Pix é manual, sem webhook. Risco de comprovante falso: confirmar o crédito no app do banco antes de enviar. | INFORMATIONAL |
| 07 | Cupons | NOT APPLICABLE. Não há cupons. | — |
| 08 | Escalada de privilégios | NOT APPLICABLE no site. No GitHub, a `main` exige PR e não tem lista de exceções. Recomendação: tokens dos agentes (Codex/Claude) com o menor acesso possível. | INFORMATIONAL |
| 09 | Autenticação | NOT APPLICABLE. Não há login. Recomendação: verificação em duas etapas na conta do GitHub, que é quem publica o site (não verificável daqui). | INFORMATIONAL |
| 10 | Prompt injection | NOT APPLICABLE no site: não há integração com IA. Arquivos como `AGENTS.md` e `lab/PROMPT-CODEX.md` (branch `lab-gpt`) instruem agentes de código; o workflow não roda IA. | INFORMATIONAL |
| 11 | XSS | **Confirmado e corrigido** (V1). Os demais `innerHTML` usam só o catálogo fixo do código. CSP adicionada. | LOW → corrigido |
| 12 | Upload de arquivos | NOT APPLICABLE. O site não recebe arquivos. | — |
| 13 | Segredos no Git | Nenhum segredo em todo o histórico (44 commits, todas as branches). `.gitignore` criado para `.env`, chaves, STL e ZIP. Nada para revogar. | — |
| 14 | Injeção / banco de dados | NOT APPLICABLE. Não há banco nem consultas. | — |

## 3. Vulnerabilidades e correções

### V1 — XSS pelo carrinho salvo no navegador · LOW · corrigida
- **Evidência:** com `localStorage.cart = {"<id válido>":"<img src=x onerror=...>"}`, `render()` inseria a quantidade em `innerHTML` e o código rodava. O teste confirmou: `window.__x` virou `true` e o contador mostrou o HTML.
- **Exploração:** exige escrever no `localStorage` da origem `vi-vini.github.io`. Isso é possível a partir de qualquer outro repositório desta mesma conta publicado no GitHub Pages, ou de uma extensão do navegador. Por isso a severidade é baixa.
- **Correção (`index.html`):** `carrinhoValido()` aceita só ids do catálogo e quantidades inteiras de 1 a 99; o botão "Adicionar" também limita a 99.

### V2 — Carrinho quebrado por item fora do catálogo · LOW · corrigida
- **Evidência:** um `cart` com um id que não existe (por exemplo, um produto removido do catálogo) ou um JSON que não é objeto gerava `TypeError` em `render()`, e o carrinho parava de funcionar até o visitante limpar os dados do navegador.
- **Correção:** a mesma validação de V1.

### V3 — Link com hash malformado ou com nome de propriedade · LOW · corrigida
- **Evidência:**
  - `#%E0%A4%A` lançava `URIError: URI malformed` em `route()`.
  - `#modelo-constructor`, `#modelo-__proto__` e `#imerso-toString` abriam o visualizador com a configuração errada e geravam `TypeError`.
- **Correção:** `decodeURIComponent` dentro de `try/catch`, e `modeloDe(id)`, que só aceita chaves próprias de `MODELS`. Esses links agora mostram "Este modelo não existe".

### V4 — WhatsApp aberto sem `noopener` · LOW · corrigida
- **Evidência:** `window.open(url, "_blank")` dava à aba do WhatsApp acesso a `window.opener` (risco de *reverse tabnabbing*).
- **Correção:** `"noopener"` nas duas chamadas (pedido e contato).

### V5 — Biblioteca de QR vinda do CDN sem verificação de integridade · LOW · corrigida
- **Correção:** `qrcode-generator` 1.4.4 (MIT, com cabeçalho de licença preservado) agora é servido de `vendor/qrcode-generator-1.4.4/qrcode.js`, com `integrity` sha384.
- **Origem do arquivo:** é o mesmo do pacote do npm, cujo `npm audit` deu 0 vulnerabilidades.

### V6 — Sem Content-Security-Policy · LOW · mitigada
- **Correção:** `<meta http-equiv="Content-Security-Policy">` dentro de `<head>`, com:
  - `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` e `frame-src 'none'`;
  - scripts só do próprio site e de `cdn.jsdelivr.net`;
  - imagens e mídia só do próprio site, `data:` e `blob:`;
  - `connect-src` restrito.
  Também foi adicionado `<meta name="referrer" content="strict-origin-when-cross-origin">`.
- **Limite:** a política mantém `'unsafe-inline'` para scripts, porque a página tem grandes scripts embutidos e é editada à mão e por agentes. Uma CSP com hash quebraria o site a cada edição. A CSP restringe origens externas, mas não bloqueia um XSS inline; a defesa contra XSS continua sendo não inserir dados externos em `innerHTML`.

## 4. Auditoria complementar

| Tema | Resultado |
|---|---|
| OWASP Top 10 | A03 (injeção): V1 corrigida. A05 (configuração): V6. A06 (componentes): `npm audit` com 0 vulnerabilidades nas versões usadas. A08 (integridade): V5 corrigida; three.js continua no CDN sem SRI (R1). A01, A02, A04, A07, A09 e A10 não se aplicam a um site estático sem dados de usuário. |
| CSRF / SSRF | NOT APPLICABLE: não há servidor. |
| CORS | O GitHub Pages serve os arquivos públicos com CORS aberto. INFORMATIONAL: não há nada privado. |
| Cookies, sessões e tokens | Não há. |
| Cabeçalhos HTTP | O GitHub Pages não permite cabeçalhos próprios. O HTTPS é garantido pelo domínio `github.io`, que está na lista HSTS dos navegadores. `X-Frame-Options` e `frame-ancestors` não funcionam por meta (R2). |
| Configuração de produção | `main` protegida por *ruleset*; *secret scanning* e *push protection* ativados. Dependabot desativado: recomendável ligar (INFORMATIONAL). |
| Permissões de armazenamento | O repositório é público e tudo vai para a web, inclusive os modelos `.glb.wasm` (R3) e as notas internas (`CONTINUACAO-LOJA.md`, sem segredos). O ZIP dos STL originais não está no repositório, como pedia a nota. |
| Dados pessoais / LGPD | O site não coleta dados. Mostra só o telefone e o e-mail do próprio autor. O carrinho fica no navegador do visitante, e o pedido segue pelo WhatsApp por ação do visitante. O Google Fonts recebe o IP de quem visita (R4). |
| Rate limiting / condições de corrida | NOT APPLICABLE. |
| Logs e erros | As mensagens de erro ao visitante são genéricas; nada sensível vai para o console. |
| Cadeia de dependências | Versões fixas no código (three 0.170.0, pathtracer 0.0.23, bvh 0.8.3). O workflow da `lab-gpt` usa `pull_request` (seguro para forks) e permissões mínimas, mas as *actions* estão fixadas por tag e não por hash (R5). |
| Branch `metaverso` | Usa `textContent`. Quando a build do Unity entrar, o AppId do Photon ficará público: isso é esperado (é um identificador de cliente), mas permite que outra pessoa consuma a cota de usuários. INFORMATIONAL. |
| Artefatos do Claude (pintura e texturas) | Fora do site. O banco do artefato aceita gravação de quem tem acesso de interação. Hoje os artefatos são privados; se forem compartilhados, convém restringir as regras de escrita. INFORMATIONAL. |

## 5. Testes executados

- **`tests/seguranca.mjs` na branch `seguranca`:** todos os itens passaram, incluindo:
  - 6 hashes maliciosos e 4 carrinhos envenenados;
  - pedido e contato pelo WhatsApp, com `noopener`;
  - QR codes;
  - galeria e gameplay;
  - visualizador do Leviathan, do Fury e da Clara, com o ray tracing ligado no Fury;
  - modo imersivo;
  - nenhuma violação de CSP e nenhum erro de script.
- **Controle negativo:** o mesmo teste na `main` original falha em 13 itens. Doze correspondem a V1 a V4. O 13º é o QR, porque lá a biblioteca vem do CDN, que estava bloqueado no ambiente de teste. Isso confirma que o teste detecta os problemas.
- **Mesclas:** `seguranca` mescla sem conflito em `leviathan-vc`, `escultura-visual`, `metaverso` e `normais`.
  - Na `leviathan-vc` mesclada, todos os itens do teste passaram.
  - O teste da Pintura (pincel, máscara de cavidade, preencher e salvar) rodou sem nenhum erro nem bloqueio de CSP, no computador e no iPhone simulados.
- **Segredos:** busca por regex em todos os commits de todas as branches. O regex foi validado antes com strings falsas de teste.
- **Dependências:** `npm audit` das versões usadas, com 0 vulnerabilidades.
- **Ambiente:** os testes usam Chromium com renderização por software. Não houve teste em iPhone ou Safari reais.

## 6. Problemas pendentes e riscos residuais

| Id | Item | Severidade | Situação |
|---|---|---|---|
| R1 | three.js, three-gpu-pathtracer e three-mesh-bvh vêm do jsDelivr sem SRI. Se o CDN for comprometido, o código entra no site. | LOW | BLOCKED: daqui não dá para baixar do jsDelivr para conferir os bytes servidos, e um hash errado derrubaria todo o 3D. Opções: servir esses arquivos do próprio site (como foi feito com o QR) ou usar `integrity` no importmap, depois de conferir os hashes num navegador real. |
| R2 | Clickjacking: não há `frame-ancestors` (o GitHub Pages não aceita o cabeçalho e a meta não vale). | LOW | BLOCKED (infraestrutura). Risco baixo: não há ação sensível com um clique. Resolve com um domínio próprio atrás de um CDN que permita cabeçalhos. |
| R3 | Os modelos 3D publicados podem ser baixados por qualquer pessoa. | INFORMATIONAL | Inerente a um visualizador web. Os arquivos são versões reduzidas e comprimidas. |
| R4 | O Google Fonts recebe o IP dos visitantes (ponto de atenção na LGPD). | INFORMATIONAL | Opcional: servir as fontes pelo próprio site. |
| R5 | *Actions* do workflow da `lab-gpt` fixadas por tag, e não por hash. | LOW | Recomendação: fixar por SHA ao mesclar a `lab-gpt`. |
| R6 | Preço e total do pedido são editáveis pelo cliente (texto no WhatsApp). | LOW | Controle por processo: recalcular pelo catálogo e confirmar o Pix no banco antes de enviar. |
| R7 | CSP com `'unsafe-inline'`. | LOW | Aceito pela manutenção. A regra que vale: dado externo nunca entra em `innerHTML`. |
| R8 | Projeto Unity `Metaverso_4` (outro repositório, no computador do laboratório) não auditado. | — | Fora do escopo desta rodada. |

Regra para quem editar o site daqui em diante: `PRODUCTS`, `MODELS` e textos fixos podem ir em `innerHTML`; qualquer valor vindo do `localStorage`, do hash, de formulário ou de rede vai por `textContent` ou passa por validação, como em `carrinhoValido()`.

## 7. Revisão independente

Feita por um revisor separado, que não acompanhou a produção das correções. O resultado está abaixo.

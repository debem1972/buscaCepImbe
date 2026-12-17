# Ficha Técnica de Engenharia de Software

**Projeto:** Imbé - RS | Guia Interativo de Novos CEPs por Bairro  
**Versão de referência:** 1.0 (encerramento funcional em 09/12/2026; infraestrutura Cloudflare Workers em 12/12/2026; SEO e FAQ em 17/12/2026)  
**Licença:** MIT License ([LICENSE](../LICENSE))  
**Finalidade documental:** Registro técnico, arquitetural e métrico para apresentação acadêmica.

---

## 1. Visão Geral e Propósito

A aplicação resolve um problema prático de utilidade pública no município de Imbé (RS): localizar rapidamente os novos códigos postais após a atualização cadastral dos Correios. Em vez de exigir a leitura manual de tabelas extensas em PDF, o sistema oferece um mapa ilustrado em SVG interativo e um motor de busca por endereço com desambiguação por faixa numérica e paridade.

Todo o processamento ocorre no navegador do usuário (*client-side*), sem dependência de servidor backend ou banco de dados remoto. Essa escolha reduz o custo de infraestrutura a zero, elimina pontos de falha de rede após o primeiro carregamento e garante privacidade por projeto (*privacy by design*), já que nenhum dado digitado ou captado por voz é armazenado pela aplicação.

---

## 2. Cronologia e Registro de Esforço

| Indicador | Valor Registrado |
| :--- | :--- |
| **Início formal do projeto** | 20/11/2026 às 15h30 *(preparação inicial no Git em 18/11/2026)* |
| **Último commit registrado (`main`)** | 12/12/2026 às 16h16 |
| **Data de encerramento funcional (v1.0)** | 09/12/2026 |
| **Atualização de infraestrutura (Cloudflare Workers)** | 12/12/2026 |
| **Atualização de SEO técnico, PDF oficial e FAQ** | 17/12/2026 |
| **Esforço total estimado** | ~32 horas de desenvolvimento (média de ~3h/dia em dias não consecutivos) |
| **Volume de versionamento** | 60+ commits no histórico Git (fluxo `main`, `develop`, `feature/*`, `docs/*`) |

O desenvolvimento seguiu entregas incrementais verificáveis pelo histórico de commits: estruturação do mapa SVG e da base de 733 logradouros, refinamento do motor de busca e dos traçados dos 25 bairros, ajustes de responsividade entre desktop e mobile, implementação de acessibilidade WAI-ARIA e recursos de voz, empacotamento como Progressive Web App (PWA), endurecimento de segurança com Content Security Policy (CSP), inclusão da licença MIT e refinamento do conteúdo institucional (*Sobre Mim*).  

**Atualização pós-lançamento (12/12/2026):** Preparação para migração do GitHub Pages para Cloudflare Workers — redirecionamento automático de origem, meta tags `canonical` e `og:url` para SEO em domínio customizado, `mobile-web-app-capable` para PWA nativo Android, bump do Service Worker para v12 com estratégia de cache refinada (exclusão de `index.html` explícito, verificação de `redirected`, fallback offline alterado) e backup do SW anterior em `swOriginal.js`.

**Atualização de indexação e documentação (17/12/2026):** Criação de `robots.txt` e `sitemap.xml` (com bypass no `sw.js`), otimização de `<title>`, `<meta description>`, `og:image`, `twitter:image`, inclusão de `JSON-LD` (`FAQPage`) e índice estático `#seoBairrosDirectory`, substituição do PDF de download pelo documento oficial dos Correios (`Guia CEP Imbé - Correios.pdf`) e adição do modal **❓ FAQ** com *accordion* responsivo no painel de ajuda (`?`).

---

## 3. Arquitetura e Decisões Técnicas

A aplicação adota uma arquitetura estática modular **sem dependências externas (*Zero-Dependency Vanilla Stack*)**, utilizando HTML5, CSS3 e JavaScript ES6+ puros, sem frameworks ou *bundlers*.

### Principais decisões arquiteturais
1. **Base de dados embarcada em módulo JS (`js/bairros-data.js`):** Os 25 bairros e 733 logradouros são carregados em memória diretamente no cliente, permitindo filtragem instantânea em tempo real e funcionamento integral sem internet.
2. **Mapa vetorial em SVG nativo:** Em vez de bibliotecas de mapas pesadas ou imagens estáticas, o território foi desenhado em SVG dentro do `index.html`, permitindo estilização por CSS, extrusão visual, interatividade por teclado e leitura semântica por leitores de tela.
3. **Progressive Web App (`sw.js` e `manifest.webmanifest`):** O *Service Worker* realiza cache local dos arquivos principais, dos ícones e do PDF oficial, possibilitando instalação em dispositivos móveis e consulta offline. **Atualização v12 (12/12/2026):** Estratégia de cache refinada — remoção de `index.html` da lista explícita, verificação de `redirected` antes de cachear respostas de rede, fallback offline alterado para `caches.match('./')` e `Response.error()` para não-navegação.
4. **Acessibilidade e Web Speech API:** Suporte completo a navegação por teclado (`Tab`, `Enter`, `Space`, setas e `Escape`), regiões `aria-live="polite"`, respeito a `prefers-reduced-motion`, busca por ditado (`SpeechRecognition` em `pt-BR`) e leitura em voz alta (`speechSynthesis` em `pt-BR`).
5. **Preparação para Cloudflare Workers (12/12/2026):** Redirecionamento automático de `debem1972.github.io` → domínio customizado (`buscacepimbe.novocep.workers.dev`) via `js/app.js`; meta tags `canonical` e `og:url` em `index.html` para SEO em domínio de produção; `mobile-web-app-capable` para instalação PWA nativa em Android/Chrome.

---

## 4. Métricas de Código e Tamanho dos Ativos

Os números abaixo correspondem ao levantamento direto do repositório oficial (`buscaCepImbe`) após a atualização de 17/12/2026.

### 4.1 Linhas de código por camada da aplicação

| Arquivo | Papel na Arquitetura | Linhas | Tamanho |
| :--- | :--- | :---: | :---: |
| `js/app.js` | Lógica do mapa, busca, acessibilidade, voz, FAQ, PWA e redirect | 1.559 | ~54,6 KB (54.552 bytes) |
| `css/styles.css` | Estilização da interface, modal FAQ, animações e responsividade | 1.552 | ~29,8 KB (29.820 bytes) |
| `js/bairros-data.js` | Base oficial dos 25 bairros e 733 logradouros | 1.089 | ~63,0 KB (62.995 bytes) |
| `index.html` | Estrutura semântica, SEO/JSON-LD, CSP, mapa SVG e modal FAQ | 778 | ~45,8 KB (45.776 bytes) |
| `sw.js` | Service Worker para cache e operação offline | 74 | ~2,1 KB (2.070 bytes) |
| `manifest.webmanifest` | Manifesto de instalação PWA | 26 | 690 bytes |
| `sitemap.xml` | Mapa XML da URL canônica para motores de busca | 9 | 284 bytes |
| `robots.txt` | Diretivas de rastreamento para indexadores | 4 | 86 bytes |
| **Total da aplicação** | **Núcleo funcional (código + dados + SEO/PWA)** | **5.091** | **~196 KB** |

### 4.2 Ativos complementares e documentação

| Diretório | Conteúdo | Tamanho em Disco |
| :--- | :--- | :---: |
| `icons/` | Ícones PWA e favicon (32px, 180px, 192px, 512px) | ~460 KB |
| `docs/` | Tabela oficial em PDF e documentação técnica | ~956 KB |

O núcleo web completo (HTML, CSS, JavaScript, manifesto e backup do SW) soma cerca de 177 KB antes mesmo da compressão HTTP (Gzip/Brotli), o que favorece o carregamento rápido em redes móveis e reduz o consumo de banda em hospedagens estáticas como GitHub Pages, Netlify ou Cloudflare Pages.

---

## 5. Qualidade, Segurança e Privacidade

- **Content Security Policy (CSP):** Configurada diretamente no `index.html` para restringir origens de scripts, estilos e recursos executáveis no navegador.
- **Conformidade e transparência (LGPD):** A aplicação não coleta, não armazena e não transmite dados pessoais de localização, histórico de buscas ou áudio de voz para servidores próprios. Essa política é exibida ao usuário no painel de privacidade da interface.
- **Resiliência offline:** Após o primeiro acesso ou instalação como PWA, todas as consultas por texto e número e o documento oficial em PDF operam sem conexão com a internet. Os recursos de voz seguem a disponibilidade de pacotes locais ou nuvem do navegador utilizado.
- **SEO técnico (12/12/2026):** Meta tags `canonical` e `og:url` apontando para o domínio de produção (`buscacepimbe.novocep.workers.dev`), garantindo indexação correta e compartilhamento otimizado em redes sociais.
- **PWA nativo Android (12/12/2026):** Meta tag `mobile-web-app-capable` adicionada para suporte à instalação como aplicativo nativo no Chrome Android, complementando `apple-mobile-web-app-capable` para iOS.

---

## 6. Transparência e Uso Ético de Inteligência Artificial

Para fins de integridade acadêmica e transparência técnica, registra-se o emprego de ferramentas de Inteligência Artificial como apoio ao desenvolvimento, sob direção, validação e supervisão contínua do autor:

- **Antigravity / Gemini 4:** Auxílio na concepção técnica do projeto, estruturação e escrita de código, revisão de bugs, ajustes de acessibilidade e verificação de segurança.
- **ChatGPT / GPT 6:** Geração dos ativos visuais do ícone da aplicação (utilizado no favicon e nos ícones do PWA em `icons/`).

Todas as decisões de negócio, a validação dos dados oficiais de logradouros e os testes finais em ambiente real foram conduzidos pelo autor.

---

## 7. Documentação Relacionada

- Visão de uso, funcionalidades e instruções de execução: [README.md](../README.md)
- Licença do projeto: [LICENSE](../LICENSE)
- Detalhamento algorítmico da busca por endereço, faixas e paridade: [funcionamento_motor_de_busca.md](funcionamento_motor_de_busca.md)
- Documento oficial para download: [Guia CEP Imbé - Correios.pdf](Guia%20CEP%20Imb%C3%A9%20-%20Correios.pdf)
- URL de produção (Cloudflare Workers): https://buscacepimbe.novocep.workers.dev

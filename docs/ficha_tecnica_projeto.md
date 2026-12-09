# Ficha Técnica de Engenharia de Software

**Projeto:** Imbé - RS | Guia Interativo de Novos CEPs por Bairro  
**Versão de referência:** 1.0 (encerramento em 09/12/2026)  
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
| **Último commit registrado (`main`)** | 09/12/2026 às 17h26 |
| **Data de encerramento (v1.0)** | 09/12/2026 |
| **Esforço total estimado** | ~32 horas de desenvolvimento (média de ~3h/dia em dias não consecutivos) |
| **Volume de versionamento** | 58 commits no histórico Git (fluxo `main`, `develop`, `feature/*`, `docs/*`) |

O desenvolvimento seguiu entregas incrementais verificáveis pelo histórico de commits: estruturação do mapa SVG e da base de 733 logradouros, refinamento do motor de busca e dos traçados dos 25 bairros, ajustes de responsividade entre desktop e mobile, implementação de acessibilidade WAI-ARIA e recursos de voz, empacotamento como Progressive Web App (PWA), endurecimento de segurança com Content Security Policy (CSP), inclusão da licença MIT e refinamento do conteúdo institucional (*Sobre Mim*).

---

## 3. Arquitetura e Decisões Técnicas

A aplicação adota uma arquitetura estática modular **sem dependências externas (*Zero-Dependency Vanilla Stack*)**, utilizando HTML5, CSS3 e JavaScript ES6+ puros, sem frameworks ou *bundlers*.

### Principais decisões arquiteturais
1. **Base de dados embarcada em módulo JS (`js/bairros-data.js`):** Os 25 bairros e 733 logradouros são carregados em memória diretamente no cliente, permitindo filtragem instantânea em tempo real e funcionamento integral sem internet.
2. **Mapa vetorial em SVG nativo:** Em vez de bibliotecas de mapas pesadas ou imagens estáticas, o território foi desenhado em SVG dentro do `index.html`, permitindo estilização por CSS, extrusão visual, interatividade por teclado e leitura semântica por leitores de tela.
3. **Progressive Web App (`sw.js` e `manifest.webmanifest`):** O *Service Worker* realiza cache local dos arquivos principais, dos ícones e do PDF oficial, possibilitando instalação em dispositivos móveis e consulta offline.
4. **Acessibilidade e Web Speech API:** Suporte completo a navegação por teclado (`Tab`, `Enter`, `Space`, setas e `Escape`), regiões `aria-live="polite"`, respeito a `prefers-reduced-motion`, busca por ditado (`SpeechRecognition` em `pt-BR`) e leitura em voz alta (`speechSynthesis` em `pt-BR`).

---

## 4. Métricas de Código e Tamanho dos Ativos

Os números abaixo correspondem ao levantamento direto do repositório oficial (`buscaCepImbe`) na versão 1.0 (em 09/12/2026).

### 4.1 Linhas de código por camada da aplicação

| Arquivo | Papel na Arquitetura | Linhas | Tamanho |
| :--- | :--- | :---: | :---: |
| `js/app.js` | Lógica do mapa, busca, acessibilidade, voz e PWA | 1.431 | ~50 KB (50.770 bytes) |
| `css/styles.css` | Estilização da interface, animações e responsividade | 1.349 | ~26 KB (26.155 bytes) |
| `js/bairros-data.js` | Base oficial dos 25 bairros e 733 logradouros | 1.089 | ~62 KB (62.995 bytes) |
| `index.html` | Estrutura semântica, SEO/JSON-LD, CSP e mapa SVG | 634 | ~36 KB (36.685 bytes) |
| `sw.js` | Service Worker para cache e operação offline | 69 | ~1,8 KB (1.812 bytes) |
| `manifest.webmanifest` | Manifesto de instalação PWA | 26 | 690 bytes |
| **Total da aplicação** | **Núcleo funcional (código + dados)** | **4.598** | **~175 KB** |

### 4.2 Ativos complementares e documentação

| Diretório | Conteúdo | Tamanho em Disco |
| :--- | :--- | :---: |
| `icons/` | Ícones PWA e favicon (32px, 180px, 192px, 512px) | ~460 KB |
| `docs/` | Tabela oficial em PDF e documentação técnica | ~956 KB |

O núcleo web completo (HTML, CSS, JavaScript e manifesto) soma cerca de 175 KB antes mesmo da compressão HTTP (Gzip/Brotli), o que favorece o carregamento rápido em redes móveis e reduz o consumo de banda em hospedagens estáticas como GitHub Pages, Netlify ou Cloudflare Pages.

---

## 5. Qualidade, Segurança e Privacidade

- **Content Security Policy (CSP):** Configurada diretamente no `index.html` para restringir origens de scripts, estilos e recursos executáveis no navegador.
- **Conformidade e transparência (LGPD):** A aplicação não coleta, não armazena e não transmite dados pessoais de localização, histórico de buscas ou áudio de voz para servidores próprios. Essa política é exibida ao usuário no painel de privacidade da interface.
- **Resiliência offline:** Após o primeiro acesso ou instalação como PWA, todas as consultas por texto e número e o documento oficial em PDF operam sem conexão com a internet. Os recursos de voz seguem a disponibilidade de pacotes locais ou nuvem do navegador utilizado.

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
- Fonte primária oficial: [Novos_CEPs_Imbe_Contaltec.pdf](Novos_CEPs_Imbe_Contaltec.pdf)

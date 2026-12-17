
# Busca CEP Imbé | Guia Interativo de CEP por Bairro

🔗 **Acesse:** https://buscacepimbe.novocep.workers.dev

Aplicação web leve, interativa e offline para localização rápida dos **novos CEPs de Imbé - RS**, com mapa ilustrado em SVG 3D e motor de busca por endereço com suporte a faixas numéricas e paridade.

---

## ✨ Funcionalidades

### 🗺️ Mapa Ilustrado Interativo
- Renderização visual em **SVG nativo** dos **25 bairros e localidades** de Imbé.
- Extrusão 3D e elevação dos bairros ao passar o mouse ou selecionar.
- Microanimações de ondas marítimas e elementos turísticos locais (Canal da Barra, Ponte Giuseppe Garibaldi, Lagoa Tramandaí).
- **Zoom otimizado para smartphones (`< 768px`)**: ajuste dinâmico do `viewBox` e reposicionamento automático dos elementos de apoio para ampliar a legibilidade dos nomes dos bairros em telas pequenas, preservando integralmente o layout original em tablets, iPads e desktops.

### 💡 Interface Limpa, Boas-Vindas e Ajuda Sob Demanda (Efeito Bounce)
- **Desobstrução do mapa**: Bairros superiores (como Imara e Santa Terezinha Norte) 100% visíveis em repouso, sem cards estáticos cobrindo o território.
- **Tooltip de boas-vindas**: Balão temporizado na abertura da aplicação (*"🔍 Pesquise o CEP clicando sobre seu bairro!"*, com fechamento automático em 8 segundos ou manual).
- **Botão circular de ajuda (`?`)**: Botão lúdico de 48px com relevo 3D, alinhado na vertical abaixo da Rosa dos Ventos (que adota traço cartográfico plano para não se confundir com um botão).
- **Painel temporizado com efeito *bounce***: Ao clicar em `?`, surgem os controles **⚠️ Aviso CEP**, **📄 PDF Oficial**, **❓ FAQ**, **🔒 Privacidade**, **👤 Sobre mim** e **🔊 Voz Ativa / 🔇 Voz Muda**.
- **Auto-recolhimento inteligente**: O painel de ajuda se fecha de forma autônoma após 5 segundos de inatividade ou ao clicar fora da área, restabelecendo o visual limpo do mapa.
- **Card de transição dos novos CEPs**: Informa os prazos de vigência da mudança cadastral com fechamento automático em 6 segundos ou manual.
- **Navegação rápida (Mapa Geral)**: Botão independente "🗺️ Mapa Geral" que surge com animação *bounce* ao selecionar qualquer bairro, garantindo retorno imediato à visão inicial com um clique.

### 🔍 Motor de Busca Inteligente por Endereço
- **Tolerância a formatos reais de digitação:**
  - Extração inteligente de número residencial (`nº1051`, `n° 1051`, `n1051`, `1051`).
  - Reconhecimento e descarte automático de complementos (`bloco C`, `apto 102`, `casa 2`, `fundos`).
  - Expansão automática de abreviações comuns (`R.` → `Rua`, `Av.` → `Avenida`, `Trav.` → `Travessa`, `Rod.` → `Rodovia`).
  - Normalização fonética (ignora acentos, pontuações e diferenças entre maiúsculas e minúsculas).
- **Desambiguação por faixas numéricas e paridade:**
  - Ruas extensas divididas por trechos numéricos e lados (par/ímpar) entregam o CEP exato conforme o número digitado.
  - Caso o número não seja informado para uma rua com múltiplos trechos, o app apresenta as faixas em cartões interativos para seleção com um clique.
- **Sugestões em tempo real:** Lista dinâmica de logradouros filtrados conforme a digitação.
- **Cópia com um clique:** Botão dedicado para copiar o código postal formatado diretamente para a área de transferência com feedback visual e anúncio para leitores de tela.

### ♿ Acessibilidade (WAI-ARIA), Busca por Voz e SEO
- **Navegação completa por teclado:** Todos os **25 bairros** no mapa SVG, o botão de ajuda (`?`), os diálogos e a lista de sugestões são operáveis via `Tab`, `Enter`, `Space`, setas (`ArrowUp`/`ArrowDown`) e `Escape`, com foco visível de alto contraste (`:focus-visible`) e *skip link*.
- **Suporte a leitores de tela:** Semântica HTML (`role="main"`, `<h1>` e índice de bairros acessível), `aria-label` descritivo por bairro/CEP, gerenciamento de foco nos diálogos, isolamento de elementos decorativos (`aria-hidden="true"`) e regiões `aria-live="polite"` para anunciar resultados e cópia de CEP.
- **Busca por voz e leitura em voz alta (Web Speech API):**
  - Botão de microfone (`SpeechRecognition` em `pt-BR`, exibido em navegadores compatíveis) com transição para ícone de orelha durante a escuta para ditar o nome da rua ou avenida.
  - Botão **Ouvir** (`speechSynthesis` em `pt-BR`) nos cards de resultado, leitura sincronizada do Aviso CEP e botão global **Voz Ativa / Voz Muda** para silenciar a síntese de voz a qualquer momento.
  - **Comportamento offline dos recursos de voz:**
    - *Busca por voz (`SpeechRecognition`):* na maioria dos navegadores (como Chrome e Edge), o reconhecimento de fala processa o áudio na nuvem e **requer conexão com a internet** (salvo em aparelhos com pacote de ditado offline nativo configurado). Sem internet, a busca digitada continua funcionando normalmente.
    - *Leitura em voz alta (`speechSynthesis`):* funciona offline **quando o sistema operacional/navegador possui uma voz `pt-BR` instalada localmente**; caso utilize vozes remotas em nuvem, dependerá de conexão.
- **Conforto visual:** Suporte a `@media (prefers-reduced-motion: reduce)` respeitando a preferência de movimento reduzido do sistema operacional.
- **SEO Técnico:** Metadados (`title`, `description`, `robots`, `canonical`, Open Graph com `og:image`, Twitter Card), dados estruturados `JSON-LD` (`schema.org/WebApplication`, `Place` para Imbé/RS e `FAQPage`), `robots.txt`, `sitemap.xml` e índice semântico estático dos 25 bairros para indexação em buscadores.
- **Perguntas Frequentes (FAQ):** Botão **❓ FAQ** no painel de ajuda (`?`) abrindo modal com *accordion* responsivo (`<details>`/`<summary>`) sobre como buscar por logradouro, fonte oficial (com link para a Prefeitura de Imbé), faixas numéricas, busca global, modo offline e privacidade.
- **Consulta ao Documento Original:** Botão **📄 PDF Oficial** no painel de ajuda (`?`) para download/abertura direta da tabela oficial dos Correios em PDF (`Guia CEP Imbé - Correios.pdf`).
- **Transparência e LGPD:** Botão **🔒 Privacidade** no painel de ajuda (`?`) exibindo o card informativo (com suporte a leitura em voz alta e fechamento por `Esc`/clique fora) esclarecendo que não há coleta/armazenamento de dados, nem gravação de áudio pelo aplicativo.
- **Sobre o Autor e Contato:** Botão **👤 Sobre mim** no painel de ajuda (`?`) apresentando a motivação do projeto e canais diretos de feedback (e-mail com cópia em um clique, GitHub e LinkedIn).

### 📱 Arquitetura Modular, PWA e Modo Offline
- Estruturado em **HTML5 + CSS3 + JavaScript puro** separados em módulos limpos, sem dependências externas ou bundlers.
- **Progressive Web App (PWA):** Inclui `manifest.webmanifest`, ícones dedicados (`192x192`, `512x512`, `apple-touch-icon` e favicon), cabeçalhos de cache (`_headers`) e Service Worker (`sw.js`) com cache offline de todos os recursos, versionamento automático no deploy e aviso interativo na interface (*"Nova versão disponível!"* com botão **Atualizar**) sempre que uma atualização é publicada.
- **O que funciona 100% offline:** após o primeiro carregamento ou instalação como PWA, o mapa interativo, a consulta dos 25 bairros e 733 logradouros por texto/número e o PDF oficial operam integralmente sem internet. Os recursos de voz da Web Speech API seguem as limitações de rede e de pacotes de voz locais do navegador/dispositivo.
- Funciona tanto via servidor web/GitHub Pages (com instalação PWA) quanto diretamente pelo arquivo `index.html`.

---

## 📍 Base de Dados Oficial

- **733 logradouros mapeados** a partir do documento oficial *Novos CEPs de Imbé (Contaltec Contabilidade / Correios)*.
- Cobertura completa de todas as 25 divisões territoriais do município:
  - *Área Rural de Imbé, Albatroz, Asa Branca, Centro, Courhasa, Ecadenar, Harmonia, Harmonia Extensão B, Imara, Imbé Barra Norte, Ipiranga, Mariluz, Mariluz Norte, Mariluz Plano B, Mariluz Plano C, Mariluz Plano D, Marisul, Morada do Sol, Nordeste, Nova Nordeste, Nova Santa Terezinha Norte, Presidente, Riviera, Santa Terezinha e Santa Terezinha Norte.*

## Atualizações da fonte de dados
- *A atualização de futuros logradouros e modificações de CEPs de logradouros existentes serão executados manualmente devido a ausência de conexão com qualquer API oficial dos correios por decisão arquitetural*

---

## 🗂️ Estrutura do Repositório

```
buscaCepImbe/
├── index.html                           # Aplicação principal (SEO, JSON-LD, PWA, HTML e SVG)
├── manifest.webmanifest                 # Manifesto PWA (ícones, tema e modo standalone)
├── sw.js                                # Service Worker para cache e uso offline
├── robots.txt                           # Diretivas de rastreamento para buscadores
├── sitemap.xml                          # Mapa XML da URL canônica para indexação
├── _headers                             # Cabeçalhos HTTP para Cloudflare Workers (no-cache em sw.js)
├── css/
│   └── styles.css                       # Estilos da interface, mapa e acessibilidade
├── js/
│   ├── bairros-data.js                  # Base oficial dos 25 bairros e 733 logradouros
│   └── app.js                           # Lógica do mapa, busca, acessibilidade, voz e PWA
├── icons/                               # Ícones PWA (32px, 180px, 192px, 512px) e ícones de contato
├── docs/
│   ├── Guia CEP Imbé - Correios.pdf     # Guia oficial de novos CEPs dos Correios
│   ├── ficha_tecnica_projeto.md         # Ficha técnica e métricas de engenharia de software
│   └── funcionamento_motor_de_busca.md  # Documentação técnica do motor de busca
├── LICENSE                              # Licença MIT do projeto
└── README.md                            # Documentação do projeto
```

---

## 🚀 Como Executar

1. Clone ou baixe este repositório.
2. Abra [`index.html`](index.html) diretamente no navegador **ou** sirva a pasta via servidor HTTP/HTTPS (ex.: `python3 -m http.server 8000` ou **GitHub Pages**) para habilitar a instalação como **PWA** e o cache offline via Service Worker.

---

## 🌿 Fluxo de Branching (Git Flow Simplificado)

- **`main`**: Código de produção / estável.
- **`develop`**: Linha de integração ativa.
- **`feature/*`**, **`fix/*`**, **`docs/*`**: Branches de trabalho de curta duração, integradas no `develop` via merge com `--no-ff`.

---

## 👨‍💻 Autor e Contato

Desenvolvido por **Daniel Lopes Bemfica**, graduando em **Análise e Desenvolvimento de Sistemas (UNIASSELVI)** e desenvolvedor Web Fullstack em formação.

Este projeto nasceu com o propósito cívico de ajudar os moradores e comerciantes de **Imbé - RS** a encontrarem seus novos CEPs de forma rápida, acessível e gratuita durante o período de transição cadastral.

- **E-mail profissional:** [danielbemficadev@gmail.com](mailto:danielbemficadev@gmail.com)
- **GitHub:** [github.com/debem1972](https://github.com/debem1972)
- **LinkedIn:** [linkedin.com/in/daniellopesbemfica](https://www.linkedin.com/in/daniellopesbemfica/)
- **Sugestões ou correções de logradouros:** abra uma [Issue](https://github.com/debem1972/buscaCepImbe/issues) ou envie um e-mail.

---

## 📄 Licença

Este projeto está licenciado sob a **Licença MIT** — veja o arquivo [`LICENSE`](LICENSE) para mais detalhes.

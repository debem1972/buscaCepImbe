# Imbé - RS | Guia Interativo de Novos CEPs por Bairro

Aplicação web leve, interativa e offline para localização rápida dos **novos CEPs de Imbé - RS**, com mapa ilustrado em SVG 3D e motor de busca por endereço com suporte a faixas numéricas e paridade.

---

## ✨ Funcionalidades

### 🗺️ Mapa Ilustrado Interativo (Estilo Duolingo)
- Renderização visual em **SVG nativo** dos **25 bairros e localidades** de Imbé.
- Extrusão 3D e elevação dos bairros ao passar o mouse ou selecionar.
- Microanimações de ondas marítimas e elementos turísticos locais (Canal da Barra, Ponte Giuseppe Garibaldi, Lagoa Tramandaí).
- Drawer lateral rápido como alternativa de seleção acessível para todos os 25 bairros.

### 💡 Interface Limpa e Ajuda Sob Demanda (Efeito Bounce)
- **Desobstrução do mapa**: Bairros superiores (como Imara e Santa Terezinha Norte) 100% visíveis em repouso, sem cards estáticos cobrindo o território.
- **Botão circular de ajuda (`?`)**: Botão lúdico de 48px com relevo 3D, alinhado à vertical da Rosa dos Ventos.
- **Painel temporizado com efeito *bounce***: Ao clicar em `?`, surgem suavemente com elasticidade o botão "⚠️ Aviso CEP" e a dica de operação (*"👆 Clique no seu bairro no mapa para buscar o novo CEP"*).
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
  - Botão de microfone (`SpeechRecognition` em `pt-BR`, exibido em navegadores compatíveis) para ditar o nome da rua ou avenida.
  - Botão **Ouvir** (`speechSynthesis` em `pt-BR`) nos cards de resultado para leitura do CEP em voz alta, além de leitura automática quando a busca é feita por voz.
- **Conforto visual:** Suporte a `@media (prefers-reduced-motion: reduce)` respeitando a preferência de movimento reduzido do sistema operacional.
- **SEO Técnico:** Metadados (`description`, `robots`, Open Graph, Twitter Card), dados estruturados `JSON-LD` (`schema.org/WebApplication` e `Place` para Imbé/RS) e índice semântico de bairros e faixas de CEP para indexação em buscadores.

### ⚡ Arquitetura Leve e 100% Offline
- Implementado como **Single-File Application** (HTML5 + CSS3 + JavaScript puro).
- Zero dependências externas, bundlers ou requisições de rede.
- Funciona instantaneamente direto do arquivo local em qualquer navegador moderno (desktop e mobile).

---

## 📍 Base de Dados Oficial

- **733 logradouros mapeados** a partir do documento oficial *Novos CEPs de Imbé (Contaltec Contabilidade / Correios)*.
- Cobertura completa de todas as 25 divisões territoriais do município:
  - *Área Rural de Imbé, Albatroz, Asa Branca, Centro, Courhasa, Ecadenar, Harmonia, Harmonia Extensão B, Imara, Imbé Barra Norte, Ipiranga, Mariluz, Mariluz Norte, Mariluz Plano B, Mariluz Plano C, Mariluz Plano D, Marisul, Morada do Sol, Nordeste, Nova Nordeste, Nova Santa Terezinha Norte, Presidente, Riviera, Santa Terezinha e Santa Terezinha Norte.*

---

## 🗂️ Estrutura do Repositório

```
projetoNovoCEP/
├── mapa_interativo_de_cep_imb_rs.html   # Aplicação completa (Single-File)
├── README.md                            # Documentação do projeto
├── roadmapAppNovoCEPmapaInterativo.md   # Roadmap e status das fases do projeto
└── projetoNovoCep/                      # Materiais de apoio e referências visuais
    ├── Novos_CEPs_Imbe_Contaltec.pdf    # Tabela oficial de novos CEPs
    ├── mapa-imbe.svg                    # SVG de referência cartográfica
    ├── mapaBairrosOficial.jpeg          # Delimitação oficial dos bairros
    ├── mapaImbe.jpeg                    # Mapa de referência
    ├── Mapa Ilustrado de Imbé, RS.png   # Concepção artística do mapa
    └── duolingoInterfaceEstiloBotoes.png# Guia de estilo de botões e UI
```

---

## 🚀 Como Executar

1. Clone ou baixe este repositório.
2. Dê um duplo clique no arquivo [`mapa_interativo_de_cep_imb_rs.html`](mapa_interativo_de_cep_imb_rs.html) para abri-lo diretamente em seu navegador (Google Chrome, Firefox, Safari, Edge ou navegador mobile).
3. Não requer instalação, Node.js ou servidor web ativo.

---

## 🌿 Fluxo de Branching (Git Flow Simplificado)

- **`main`**: Código de produção / estável.
- **`develop`**: Linha de integração ativa.
- **`feature/*`**, **`fix/*`**, **`docs/*`**: Branches de trabalho de curta duração, integradas no `develop` via merge com `--no-ff`.

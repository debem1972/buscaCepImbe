# Funcionamento e Regras do Motor de Busca de CEP

Este documento descreve a arquitetura interna, as regras de processamento de texto e a matriz de respostas do motor de busca do **Mapa Interativo de CEP de Imbé/RS**. Ele serve como guia para desenvolvedores que forem manter ou evoluir a aplicação e como referência técnica sobre como os endereços digitados são interpretados.

---

## 1. Visão Geral da Arquitetura de Busca

O sistema de busca opera diretamente no navegador do cliente (100% *client-side* em JavaScript puro), consumindo uma base estruturada de 733 registros oficiais dos Correios distribuídos nos 25 bairros do município.

A interação do usuário com a busca ocorre em duas camadas simultâneas:
1. **Camada Dinâmica (Sugestões em tempo real):** Enquanto o usuário digita no campo de texto (`input`), a lista de sugestões exibe opções correspondentes daquele bairro com seus respectivos CEPs. O clique em uma sugestão preenche o campo e resolve o CEP imediatamente.
2. **Camada de Submissão (Enter ou clique em Buscar):** Processa o texto bruto digitado pelo usuário, extrai entidades (nome da via, número predial, tipo de logradouro), aplica pontuação de proximidade e decide qual card de resultado exibir.

```
                          [ Usuário digita no campo ]
                                       │
                      ┌────────────────┴────────────────┐
                      ▼                                 ▼
           [ Digitação em tempo real ]         [ Submissão: Enter/Botão ]
                      │                                 │
           `renderSuggestions()`               `showCepResult()`
                      │                                 │
           Filtra vias do bairro               `normalizar()`
           (Prefixos e substrings)             `extrairNumero()`
                      │                        `extrairNomeRua()`
                      ▼                        `removerTipo()`
             Lista suspensa com                         │
             até 10 sugestões                           ▼
                      │                        `buscarRuas(bairro, query)`
                      │                                 │
                      │                    ┌────────────┴────────────┐
                      │                    ▼                         ▼
                      │             Encontrou no Bairro?       Não encontrou?
                      │                    │                         │
                      │          ┌─────────┴─────────┐       `buscarOcorrenciasGlobais()`
                      │          ▼                   ▼               │
                      │      1 Resultado       > 1 Resultados  ┌─────┴─────┐
                      │      (Card Verde)      (Seleção de     ▼           ▼
                      │                         Trechos)    Outro bairro  Não existe
                      │                                         │          │
                      │                                    Card Amarelo  Card Vermelho
                      │                                    Cross-Bairro  Não Localizado
                      ▼                                         │          │
           [ Clique na sugestão ] ──────────────────────────────┘          │
                      │                                                    │
                      ▼                                                    ▼
            Preenchimento e CEP                                    Exibe orientação
```

---

## 2. Processamento e Normalização de Texto

Para evitar falhas causadas por variações comuns de escrita, a função `normalizar(str)` higieniza a cadeia de caracteres antes de qualquer comparação:

```javascript
function normalizar(str) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // Remove acentos
    .replace(/\bn[ºo°]\s*/gi, '')                      // Trata nº, no, n°
    .replace(/\bav\b\.?/g, 'avenida')                 // Expande abreviações
    .replace(/\br\b\.?/g, 'rua')
    .replace(/\btrav\b\.?/g, 'travessa')
    .replace(/\brod\b\.?/g, 'rodovia')
    .replace(/\b(n|no|num|numero)\b\.?/g, ' ')
    .replace(/\b(bloco|bl|apto|apt|ap|casa|fundos|sobrado|lote|quadra|qd)\b.*$/gi, ' ') // Remove complementos
    .replace(/[,;.\-\/]/g, ' ')                       // Converte pontuações em espaços
    .replace(/\s+/g, ' ')                             // Condensa múltiplos espaços
    .trim();
}
```

### O que o normalizador resolve:
- **Acentuação e caixa:** `Avenida Getúlio Vargas`, `avenida getulio vargas` e `AVENIDA GETULIO VARGAS` viram `avenida getulio vargas`.
- **Abreviações de logradouro:** `r.` e `r` viram `rua`; `av.` vira `avenida`; `trav.` vira `travessa`.
- **Pontuação e números com vírgula:** `Rua Washington Luiz, 1051` vira `rua washington luiz 1051`.
- **Prefixos numéricos:** `nº 1051`, `num. 1051` ou `n 1051` têm seus prefixos eliminados.
- **Complementos de endereço:** Termos como `apto 301`, `bloco B`, `casa 2` ou `fundos` são descartados, mantendo apenas o nome da via e o número principal.

---

## 3. Extração de Entidades e Remoção de Tipos

Três funções auxiliares dividem a consulta tratada:

1. **`extrairNumero(str)`**: Localiza números de 1 a 6 dígitos (`/\b(\d{1,6})\b/`). Se encontrar, retorna um inteiro (`1051`); caso contrário, retorna `null`.
2. **`extrairNomeRua(query)`**: Remove os números do texto, deixando apenas as palavras que formam o nome do logradouro.
3. **`removerTipo(str)`**: Retira do início da string palavras como `rua`, `avenida`, `travessa`, `rodovia`, `beco`, `parque`, `alameda`, `largo` ou `passarela`.

*Exemplo prático:*
- Entrada bruta: `"R. Washington Luiz, 1051 apto 202"`
- Texto após normalizar: `"rua washington luiz 1051"`
- `extrairNumero`: `1051`
- `extrairNomeRua`: `"rua washington luiz"`
- `removerTipo`: `"washington luiz"`

---

## 4. Algoritmo de Correspondência e Sistema de Pontuação (Scoring)

Dentro do bairro selecionado, a função `buscarRuas(bairro, query)` compara o nome pesquisado com cada logradouro cadastrado e atribui uma nota de relevância de 0 a 100:

| Pontuação | Critério Técnico | Exemplo de Busca | Logradouro no Banco |
| :---: | :--- | :--- | :--- |
| **100** | Correspondência exata incluindo o tipo de logradouro (`rNome === qNome`). | `rua washington luiz` | `Rua Washington Luiz` |
| **90** | Correspondência exata sem o tipo (`rSemTipo === qSemTipo`). | `washington luiz` | `Rua Washington Luiz` |
| **80** | Casamento de palavra inteira com limite de borda (`\b...\b`). | `luiz` | `Rua Washington Luiz` |
| **70** | Início do nome do logradouro (`startsWith`). | `washington` | `Rua Washington Luiz` |
| **65** | Inverso com limite de palavra (logradouro contido na consulta). | `avenida presidente itamar franco norte` | `Avenida Presidente Itamar Franco` |
| **50** | Substring simples com mais de 2 letras (`includes`). | `shing` | `Rua Washington Luiz` |

Após avaliar todos os itens, o sistema filtra apenas os registros que empataram na **maior pontuação encontrada** (`maxScore`). Se nenhuma regra atingir pontuação superior a zero, o retorno local é vazio e o fluxo segue para a busca global.

---

## 5. Validação de Faixas Numéricas e Paridade (`numeroBate`)

Em vias onde o CEP varia conforme o trecho, a função `numeroBate(rua, numero)` valida se o número informado pelo usuário pertence àquele trecho específico:

```javascript
function numeroBate(rua, numero) {
  if (rua.faixaInicio == null) return true; // Via de CEP único aceita qualquer número
  if (numero == null) return true;          // Sem número digitado, mantém o trecho como candidato

  const ini = rua.faixaInicio;
  const fim = rua.faixaFim;                 // null indica "ao fim" (sem limite superior)

  // Validação de paridade (lado da rua)
  if (rua.lado === 'par' && numero % 2 !== 0) return false;
  if (rua.lado === 'impar' && numero % 2 !== 1) return false;

  // Validação do intervalo
  if (numero < ini) return false;
  if (fim !== null && numero > fim) return false;

  return true;
}
```

---

## 6. Ruas de CEP Único vs. Ruas com Múltiplos Trechos

A base oficial de Imbé possui duas estruturas distintas de vias:

### Vias com CEP Único
- **Exemplo:** `Rua Washington Luiz` (Bairro Presidente, CEP `94650-798`).
- Não possuem `faixaInicio` nem `faixaFim`. O CEP atende a via inteira.
- **Digitando sem número:** Retorna diretamente o CEP da rua.
- **Digitando com qualquer número:** O sistema valida que `faixaInicio == null`, confirma a correspondência e exibe o CEP da rua com o número informado.

### Vias com Múltiplos Trechos / Faixas Numéricas
- **Exemplo:** `Avenida Presidente Itamar Franco` ou `Rua Getúlio Vargas`.
- **Digitando com número (ex: `Getúlio Vargas 300`):** O sistema aplica `numeroBate`, descarta trechos incompatíveis e retorna o card com o CEP exato daquela faixa e lado.
- **Digitando sem número (ex: `Getúlio Vargas`):** O sistema encontra mais de um registro correspondente (`matches.length > 1`) e monta a lista de seleção com as faixas de numeração e lados (par/ímpar) para que o usuário escolha o seu trecho.

---

## 7. Busca Global e Redirecionamento Cross-Bairro

Quando um logradouro não é localizado no bairro atualmente selecionado, o sistema executa `buscarOcorrenciasGlobais(query)` varrendo os demais 24 bairros de Imbé:

1. **Rua encontrada em outro bairro com número exato:**
   - Ocorre quando o usuário digita nome e número e há correspondência única em outro bairro (ex: digitou uma rua exclusiva do Centro enquanto estava com Presidente selecionado).
   - O sistema abre o **Card Amarelo de Redirecionamento Cross-Bairro**: *"O endereço '...' pertence ao bairro [Nome do Bairro]"*, com botão para copiar o CEP.
2. **Rua encontrada em outro(s) bairro(s) sem número ou com múltiplos trechos:**
   - O sistema abre o card **"Logradouro Não Pertence a Este Bairro"** com uma listagem clicável dos bairros onde a via existe.
   - Ao clicar em um bairro da lista, o sistema seleciona o bairro no mapa e abre o resultado correspondente.
3. **Rua não encontrada em nenhum bairro do município:**
   - O sistema abre o card vermelho **"Logradouro Não Localizado"**: *"O endereço '...' não foi localizado na tabela oficial do município de Imbé/RS. Confira a digitação."*

---

## 8. Matriz Prática de Casos de Uso (Referência: Bairro Presidente)

Esta tabela sintetiza os cenários de teste reais no Bairro Presidente, com foco na `Rua Washington Luiz` (CEP `94650-798`):

| Entrada do Usuário | Tipo de Consulta | Processamento Interno | Resposta do Sistema |
| :--- | :--- | :--- | :--- |
| `Rua Washington Luiz` | Nome exato com tipo | Pontuação 100 no bairro. | ✅ **Exibe CEP `94650-798`**. |
| `Washington Luiz` | Nome correto sem tipo | Pontuação 90 (`removerTipo` casa com `washington luiz`). | ✅ **Exibe CEP `94650-798`**. |
| `r. washington luiz` | Com abreviação | Normalizador converte `r.` em `rua`. Pontuação 100. | ✅ **Exibe CEP `94650-798`**. |
| `rua washington luiz 1051` | Com número sem vírgula | Extrai `1051`. Rua sem faixa aceita qualquer número. | ✅ **Exibe CEP `94650-798`**. |
| `Rua Washington Luiz, 1051` | Com número após vírgula | Remove vírgula, extrai `1051` e limpa o nome da via. | ✅ **Exibe CEP `94650-798`**. |
| `Rua Washington Luiz nº 1051` | Com prefixo de número | Remove `nº`, extrai `1051` e limpa o nome da via. | ✅ **Exibe CEP `94650-798`**. |
| `Rua Washington Luiz 1051 apto 2` | Com complemento | Corta a partir de `apto`, extrai `1051` e limpa o nome. | ✅ **Exibe CEP `94650-798`**. |
| `Washigton Luiz` *(sem "n")* | Erro ortográfico no nome | Busca exata e de substring falham. Busca global também não encontra. | ❌ **Logradouro Não Localizado** (aviso vermelho). |
| `Rua Washington Luis` *(com "s")* | Troca fonética ("s" por "z") | Busca exata falha pois não há cálculo fonético/Levenshtein. | ❌ **Logradouro Não Localizado** (aviso vermelho). |
| `Avenida Beira-Mar` | Rua de outro bairro | Não existe em Presidente; busca global acha no Centro. | ⚠️ **Redirecionamento Cross-Bairro** (aviso amarelo). |

---

## 9. Limitações Conhecidas e Recomendações para Evolução

1. **Ausência de Algoritmo Fonético / Distância Levenshtein:**
   - Atualmente, erros de digitação como `Washigton` (sem `n`) ou `Luis` (com `s`) falham na submissão direta se o usuário não clicar na lista de sugestões.
   - *Possível melhoria futura:* Implementar uma função leve de distância Levenshtein (tolerância de até 1 ou 2 caracteres para termos com mais de 5 letras) ou algoritmo Soundex/Metaphone adaptado ao português.
2. **Dependência da Seleção Prévia do Bairro:**
   - O mapa interativo foi desenhado com o conceito de navegação guiada por bairro. O campo de busca opera no contexto do bairro ativo e recorre à busca global apenas como contingência.
3. **Desempenho da Base em Memória:**
   - Toda a filtragem roda em menos de 5ms no navegador devido ao tamanho compacto dos dados (733 registros). Não há necessidade de chamadas de rede ou APIs externas para a busca.

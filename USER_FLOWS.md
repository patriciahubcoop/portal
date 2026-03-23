# User Flows - Sistema de Gestão de Cooperativas de Crédito

Este documento apresenta os principais fluxos de usuário do sistema, baseado nas melhores práticas de UX design.

## 📋 Índice
1. [Login e Autenticação](#1-login-e-autenticação)
2. [Navegação Relatórios → Transações](#2-navegação-relatórios--transações)
3. [Geração de Relatórios](#3-geração-de-relatórios)
4. [Aplicação de Filtros em Transações](#4-aplicação-de-filtros-em-transações)
5. [Fluxo de Upgrade de Acesso](#5-fluxo-de-upgrade-de-acesso)
6. [Suporte ao Usuário](#6-suporte-ao-usuário)

---

## 1. Login e Autenticação

Fluxo de login com hierarquia de 4 tipos de acesso (Master, Admin/Central, Cooperativa, PA).

```mermaid
flowchart TD
    A[Usuário acessa o sistema] --> B{Já possui cadastro?}
    B -->|Sim| C[Tela de Login]
    B -->|Não| D[Tela de Registro]
    
    C --> E[Insere credenciais]
    E --> F{Credenciais válidas?}
    F -->|Não| G[Mensagem de erro]
    G --> C
    F -->|Sim| H{Tipo de acesso?}
    
    H -->|Master| I[Dashboard Master - Acesso Total]
    H -->|Admin/Central| J[Dashboard Admin - Gestão Central]
    H -->|Cooperativa| K[Dashboard Cooperativa - Gestão Local]
    H -->|PA| L[Dashboard PA - Acesso Limitado]
    
    D --> M[Preenche formulário]
    M --> N[Valida dados]
    N --> O{Aprovado?}
    O -->|Sim| P[Conta criada]
    O -->|Não| Q[Solicita correção]
    Q --> M
    P --> C
    
    style I fill:#428177,color:#fff
    style J fill:#428177,color:#fff
    style K fill:#428177,color:#fff
    style L fill:#428177,color:#fff
```

---

## 2. Navegação Relatórios → Transações

Fluxo de redirecionamento inteligente entre páginas com filtros pré-aplicados.

```mermaid
flowchart TD
    A[Usuário na página Relatórios] --> B[Navega para aba Transações]
    B --> C[Visualiza cards de relatórios]
    C --> D{Qual relatório?}
    
    D -->|Total de Transações| E[Clica em Gerar]
    D -->|Parcelamentos| F[Clica em Gerar]
    D -->|Outros relatórios| G[Clica em Gerar]
    
    E --> H[Download do relatório]
    H --> I[Fim da sessão]
    
    F --> J[Redireciona para página Transações]
    J --> K[Filtro Crédito Parcelado 2x+ pré-aplicado]
    K --> L[Visualiza transações filtradas]
    L --> M{Deseja ajustar filtros?}
    M -->|Sim| N[Modifica filtros]
    M -->|Não| O[Analisa dados]
    N --> L
    
    G --> H
    
    style J fill:#428177,color:#fff
    style K fill:#428177,color:#fff
```

---

## 3. Geração de Relatórios

Fluxo completo de geração de relatórios com múltiplas categorias.

```mermaid
flowchart TD
    A[Usuário acessa Relatórios] --> B[Visualiza tabs de categorias]
    B --> C{Seleciona categoria}
    
    C -->|Transações| D[Exibe 5 cards]
    C -->|Serviços| E[Exibe cards de serviços]
    C -->|Cooperativas e PAs| F[Exibe cards de cooperativas]
    C -->|Faturas| G[Exibe cards de faturas]
    C -->|Financeiro| H[Exibe cards financeiros]
    C -->|Cooperados| I[Exibe cards de cooperados]
    C -->|Regulatório| J[Exibe cards regulatórios]
    C -->|Cartões| K[Exibe cards de cartões]
    
    D --> L[Usuário clica em Gerar]
    E --> L
    F --> L
    G --> L
    H --> L
    I --> L
    J --> L
    K --> L
    
    L --> M{Tipo de relatório}
    M -->|Parcelamentos| N[Redireciona para Transações]
    M -->|Outros| O[Processa download]
    
    N --> P[Abre com filtro aplicado]
    O --> Q[Relatório gerado]
    Q --> R[Download iniciado]
    R --> S[Fim da sessão]
    
    style L fill:#364153,color:#fff
    style N fill:#428177,color:#fff
    style Q fill:#428177,color:#fff
```

---

## 4. Aplicação de Filtros em Transações

Fluxo de filtros inteligentes com três tipos de compra.

```mermaid
flowchart TD
    A[Usuário na página Transações] --> B[Visualiza FilterBar]
    B --> C[Seleciona filtros]
    
    C --> D{Tipo de Compra}
    D -->|Débito| E[Aplica filtro Débito]
    D -->|Crédito à Vista 1x| F[Aplica filtro Crédito 1x]
    D -->|Crédito Parcelado 2x+| G[Aplica filtro Crédito Parcelado]
    D -->|Todos| H[Remove filtro de tipo]
    
    E --> I[Atualiza tabela]
    F --> I
    G --> I
    H --> I
    
    I --> J{Mais filtros?}
    J -->|Sim - Período| K[Seleciona data inicial/final]
    J -->|Sim - Cooperativa| L[Seleciona cooperativa]
    J -->|Sim - Status| M[Seleciona status]
    J -->|Não| N[Visualiza resultados]
    
    K --> O[Aplica filtro de período]
    L --> P[Aplica filtro de cooperativa]
    M --> Q[Aplica filtro de status]
    
    O --> I
    P --> I
    Q --> I
    
    N --> R{Satisfeito com resultados?}
    R -->|Sim| S[Analisa dados]
    R -->|Não| T[Ajusta filtros]
    T --> C
    
    S --> U[Exporta ou navega]
    
    style E fill:#428177,color:#fff
    style F fill:#428177,color:#fff
    style G fill:#428177,color:#fff
```

---

## 5. Fluxo de Upgrade de Acesso

Fluxo para quando um usuário PA ou Cooperativa precisa de mais permissões.

```mermaid
flowchart TD
    A[Usuário acessa funcionalidade restrita] --> B[Sistema detecta permissão insuficiente]
    B --> C[Exibe modal de upgrade]
    C --> D{Usuário responde}
    
    D -->|Solicitar acesso| E[Abre formulário de solicitação]
    D -->|Dispensar| F[Retorna para página anterior]
    D -->|Fechar modal| F
    
    E --> G[Preenche justificativa]
    G --> H[Envia solicitação]
    H --> I[Notifica administrador]
    I --> J[Aguarda aprovação]
    
    J --> K{Solicitação aprovada?}
    K -->|Sim| L[Recebe email de confirmação]
    K -->|Não| M[Recebe email de recusa]
    
    L --> N[Login com novo nível de acesso]
    N --> O[Acessa funcionalidade]
    
    M --> P{Deseja reenviar?}
    P -->|Sim| E
    P -->|Não| F
    
    style L fill:#428177,color:#fff
    style N fill:#428177,color:#fff
```

---

## 6. Suporte ao Usuário

Fluxo de suporte com chatbot e escalonamento para atendimento humano.

```mermaid
flowchart TD
    A[Usuário clica em Ajuda] --> B[Abre chat de suporte]
    B --> C[Chatbot: Como posso ajudar?]
    
    C --> D[Usuário digita pergunta]
    D --> E{Chatbot encontra resposta?}
    
    E -->|Sim| F[Exibe artigo/resposta]
    E -->|Não| G[Busca em FAQ]
    
    F --> H{Resolveu o problema?}
    H -->|Sim| I[Pergunta: Foi útil?]
    H -->|Não| J[Falar com atendente]
    
    G --> K[Exibe artigos relacionados]
    K --> L{Encontrou solução?}
    L -->|Sim| I
    L -->|Não| J
    
    I --> M{Avaliação}
    M -->|Positiva| N[Agradece e encerra]
    M -->|Negativa| O[Solicita feedback]
    O --> P[Registra feedback]
    P --> N
    
    J --> Q[Conecta com atendente humano]
    Q --> R[Aguarda disponibilidade]
    R --> S[Inicia conversa com atendente]
    S --> T[Atendente resolve problema]
    T --> U{Problema resolvido?}
    U -->|Sim| I
    U -->|Não| V[Escalona para suporte avançado]
    V --> W[Registra ticket]
    W --> X[Recebe email de acompanhamento]
    
    style J fill:#428177,color:#fff
    style T fill:#428177,color:#fff
```

---

## 🎨 Legenda de Cores

- **Verde (#428177)**: Ações de sucesso ou pontos-chave
- **Cinza (#364153)**: Botões e ações principais
- **Amarelo**: Estados de atenção ou pendência
- **Vermelho**: Erros ou ações críticas

---

## 📊 Melhores Práticas Aplicadas

Baseado no artigo "11 User Flow Examples + How to Inform UX Design With Them":

### ✅ 1. Objetivo Definido (SMART Goals)
Cada fluxo tem um objetivo específico, mensurável e relevante:
- Login: Autenticar usuário em < 30 segundos
- Relatórios: Gerar relatório em < 3 cliques
- Filtros: Aplicar filtros em < 5 segundos

### ✅ 2. Caminhos Alternativos
Todos os fluxos incluem:
- Opções de "dispensar" ou "voltar"
- Tratamento de erros
- Caminhos alternativos para diferentes decisões

### ✅ 3. Pontos de Decisão Claros
Diamantes (◇) representam decisões do usuário, com múltiplas saídas possíveis.

### ✅ 4. Feedback Loop
Usuários podem voltar e ajustar escolhas sem perder progresso:
- Filtros podem ser modificados
- Formulários permitem correção
- Erros oferecem nova tentativa

### ✅ 5. Design Centrado no Usuário
- Respeita a hierarquia de acesso
- Oferece atalhos (ex: redirecionamento Parcelamentos)
- Minimiza fricção com filtros pré-aplicados

---

## 🛠️ Como Usar Este Documento

### Para Visualizar os Diagramas:
1. **GitHub/GitLab**: Os diagramas Mermaid são renderizados automaticamente
2. **VS Code**: Instale extensão "Markdown Preview Mermaid Support"
3. **Online**: Cole o código em [mermaid.live](https://mermaid.live)
4. **Figma/FigJam**: Use plugins como "Mermaid Chart" ou exporte como SVG

### Para Editar:
```mermaid
flowchart TD
    A[Início] --> B{Decisão}
    B -->|Opção 1| C[Resultado 1]
    B -->|Opção 2| D[Resultado 2]
    
    style C fill:#428177,color:#fff
```

---

## 📝 Próximos Passos

1. **Validar com usuários reais**: Teste os fluxos com usuários Master, Admin, Cooperativa e PA
2. **Coletar feedback**: Use surveys in-app após cada fluxo completado
3. **Medir métricas**:
   - Tempo médio para completar cada fluxo
   - Taxa de abandono em cada etapa
   - Pontos de fricção (onde usuários mais erram)
4. **Iterar**: Ajuste os fluxos baseado nos dados coletados

---

**Criado em**: Janeiro 2026  
**Versão**: 1.0  
**Padrão de Design**: Corporativo moderno com #428177

# 📊 Dados Mock do Sistema de Gestão de Cooperativas

Este arquivo contém todos os dados estruturados em formato de tabela para o sistema.

## 📁 Estrutura de Dados

### 1. **COOPERATIVAS** (3 registros)
Cooperativas cadastradas no sistema.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | number | Identificador único |
| `nome` | string | Nome da cooperativa |
| `cnpj` | string | CNPJ formatado |
| `responsavel` | string | Nome do responsável |
| `email` | string | E-mail de contato |
| `telefone` | string | Telefone formatado |
| `cidade` | string | Cidade |
| `estado` | string | UF |
| `dataCadastro` | string | Data de cadastro (YYYY-MM-DD) |
| `status` | string | Ativa/Inativa |
| `totalPAs` | number | Quantidade de PAs |
| `totalCooperados` | number | Total de cooperados |
| `totalCartoes` | number | Total de cartões |
| `volumeMensal` | string | Volume mensal formatado |

**Cooperativas disponíveis:**
- JiCred (5 PAs, 12.450 cooperados)
- Crediserv (8 PAs, 18.670 cooperados)
- Coopsul (4 PAs, 7.890 cooperados)

---

### 2. **POSTOS DE ATENDIMENTO** (11 registros)
PAs vinculados às cooperativas.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | number | Identificador único |
| `codigo` | string | Código do PA |
| `nome` | string | Nome do PA |
| `cooperativa` | string | Nome da cooperativa |
| `cooperativaId` | number | ID da cooperativa |
| `endereco` | string | Endereço completo |
| `cidade` | string | Cidade |
| `estado` | string | UF |
| `responsavel` | string | Nome do responsável |
| `email` | string | E-mail do PA |
| `telefone` | string | Telefone formatado |
| `totalCooperados` | number | Cooperados do PA |
| `totalCartoes` | number | Cartões do PA |
| `volumeMensal` | string | Volume mensal formatado |
| `status` | string | Ativo/Inativo |

**Distribuição:**
- **JiCred:** PA Centro, PA Norte, PA Sul, PA Leste, PA Oeste
- **Crediserv:** PA 01, PA 02, PA 03
- **Coopsul:** PA 03, PA 04, PA 05

---

### 3. **COOPERADOS** (12 registros)
Cooperados cadastrados com vinculação a cooperativa e PA.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | number | Identificador único |
| `nome` | string | Nome completo |
| `cpf` | string | CPF formatado |
| `email` | string | E-mail |
| `telefone` | string | Telefone formatado |
| `dataNascimento` | string | Data nascimento (YYYY-MM-DD) |
| `cooperativa` | string | Nome da cooperativa |
| `cooperativaId` | number | ID da cooperativa |
| `pa` | string | Nome do PA |
| `paId` | number | ID do PA |
| `conta` | string | Número da conta |
| `tipo` | string | Titular/Adicional |
| `funcao` | string | Multiplo/Credito/Debito |
| `funcaoColor` | string | Classes CSS para badge |
| `dataCadastro` | string | Data cadastro (YYYY-MM-DD) |
| `status` | string | Ativo/Inativo |
| `temCartao` | boolean | Possui cartão? |
| `quantidadeCartoes` | number | Qtd de cartões |
| `limiteTotal` | string | Limite total formatado |
| `volumeMensal` | string | Volume mensal formatado |

**Distribuição por PA:**
- **JiCred - PA Centro:** 4 cooperados
- **JiCred - PA Norte:** 2 cooperados
- **JiCred - PA Sul:** 1 cooperado
- **Crediserv - PA 01:** 2 cooperados
- **Crediserv - PA 02:** 1 cooperado
- **Coopsul - PA 03:** 2 cooperados

---

### 4. **CARTÕES** (11 registros)
Cartões emitidos para os cooperados.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | ID do cartão |
| `numeroCartao` | string | 4 últimos dígitos (**** XXXX) |
| `numeroCompleto` | string | Número completo |
| `cooperado` | string | Nome do cooperado |
| `cooperadoId` | number | ID do cooperado |
| `cpf` | string | CPF do cooperado |
| `cooperativa` | string | Nome da cooperativa |
| `cooperativaId` | number | ID da cooperativa |
| `pa` | string | Nome do PA |
| `paId` | number | ID do PA |
| `conta` | string | Número da conta |
| `tipo` | string | Crédito/Débito/Múltiplo |
| `bandeira` | string | Mastercard/Visa |
| `categoria` | string | Classic/Gold/Platinum/Black |
| `limiteTotal` | number | Limite total (valor numérico) |
| `limiteDisponivel` | number | Limite disponível |
| `limiteUtilizado` | number | Limite utilizado |
| `dataEmissao` | string | Data emissão (YYYY-MM-DD) |
| `dataValidade` | string | Data validade (YYYY-MM-DD) |
| `status` | string | Ativo/Bloqueado/Vencido |
| `statusColor` | string | Classes CSS para badge |
| `statusEntrega` | string | Entregue/Em trânsito/Aguardando |
| `dataEntrega` | string | Data entrega (YYYY-MM-DD) |
| `bloqueado` | boolean | Está bloqueado? |
| `motivoBloqueio` | string\|null | Motivo do bloqueio |
| `virtualizado` | boolean | Tem cartão virtual? |
| `wallet` | string\|null | Apple/Google/Samsung Pay |

**Distribuição:**
- **JiCred - PA Centro:** 4 cartões (3 ativos, 1 bloqueado)
- **JiCred - PA Norte:** 2 cartões (todos ativos)
- **Crediserv - PA 01:** 2 cartões (1 vencido, 1 bloqueado)
- **Crediserv - PA 02:** 1 cartão (ativo)
- **Coopsul - PA 03:** 2 cartões (todos ativos)

---

### 5. **TRANSAÇÕES** (12 registros)
Transações realizadas com os cartões.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | ID da transação |
| `data` | string | Data (YYYY-MM-DD) |
| `hora` | string | Hora (HH:mm) |
| `cartaoId` | string | ID do cartão |
| `numeroCartao` | string | 4 últimos dígitos |
| `cooperado` | string | Nome do cooperado |
| `cooperativa` | string | Nome da cooperativa |
| `pa` | string | Nome do PA |
| `estabelecimento` | string | Nome do estabelecimento |
| `categoria` | string | Categoria da compra |
| `valor` | number | Valor da transação |
| `tipo` | string | Tipo da transação |
| `status` | string | Aprovada/Negada/Bloqueada |
| `statusColor` | string | Classes CSS para badge |
| `mcc` | string | Merchant Category Code |
| `autorizacao` | string\|null | Código de autorização |
| `nsu` | string\|null | NSU da transação |

**Categorias:**
- Alimentação, Eletrônicos, Combustível, Vestuário
- E-commerce, Saúde, Transporte, Entretenimento, Restaurante

---

### 6. **FATURAS** (11 registros)
Faturas geradas para os cartões.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | string | ID da fatura |
| `mesReferencia` | string | Mês/Ano (MM/YYYY) |
| `cartaoId` | string | ID do cartão |
| `numeroCartao` | string | 4 últimos dígitos |
| `cooperado` | string | Nome do cooperado |
| `cooperativa` | string | Nome da cooperativa |
| `pa` | string | Nome do PA |
| `dataVencimento` | string | Data vencimento (YYYY-MM-DD) |
| `dataFechamento` | string | Data fechamento (YYYY-MM-DD) |
| `valorTotal` | number | Valor total |
| `valorMinimo` | number | Valor mínimo (10%) |
| `valorPago` | number | Valor pago |
| `saldo` | number | Saldo devedor |
| `status` | string | Em Aberto/Paga/Vencida |
| `statusColor` | string | Classes CSS para badge |
| `diasAtraso` | number | Dias em atraso |
| `juros` | number | Juros calculados |
| `multa` | number | Multa calculada |
| `totalTransacoes` | number | Qtd de transações |
| `pagamentoAutomatico` | boolean | Débito automático? |

**Status:**
- **Em Aberto:** 8 faturas
- **Paga:** 2 faturas
- **Vencida:** 2 faturas (com juros e multa)

---

### 7. **USUÁRIOS DO SISTEMA** (7 registros)
Usuários que acessam o sistema.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | number | Identificador único |
| `nome` | string | Nome completo |
| `email` | string | E-mail de acesso |
| `perfil` | string | Admin/Master/Cooperativa/PA |
| `perfilColor` | string | Classes CSS para badge |
| `cooperativa` | string | Nome da cooperativa |
| `pa` | string | Nome do PA |
| `status` | string | Ativo/Inativo |
| `statusColor` | string | Classes CSS para badge |
| `dataCriacao` | string | Data criação (YYYY-MM-DD) |
| `ultimoAcesso` | string | Data/hora último acesso |

**Perfis:**
- **Admin/Central:** 1 usuário (acesso total)
- **Master:** 1 usuário (apenas configurações)
- **Cooperativa:** 3 usuários (JiCred, Crediserv, Coopsul)
- **PA:** 2 usuários (PA Centro, PA Norte)

---

## 🔧 Funções Auxiliares

### `filtrarCooperados(cooperativa?, pa?)`
Filtra cooperados por cooperativa e/ou PA.

```typescript
// Todos os cooperados da CoopCred
const cooperadosCoopCred = filtrarCooperados("CoopCred");

// Apenas do PA Centro
const cooperadosPACentro = filtrarCooperados("CoopCred", "PA Centro");
```

### `filtrarCartoes(cooperativa?, pa?, status?)`
Filtra cartões por cooperativa, PA e/ou status.

```typescript
// Cartões ativos da CoopCred
const cartoesAtivos = filtrarCartoes("CoopCred", undefined, "Ativo");

// Cartões do PA Centro
const cartoesPACentro = filtrarCartoes("CoopCred", "PA Centro");
```

### `filtrarTransacoes(cooperativa?, pa?)`
Filtra transações por cooperativa e/ou PA.

```typescript
// Transações do PA Centro
const transacoesPACentro = filtrarTransacoes("JiCred", "PA Centro");
```

### `filtrarFaturas(cooperativa?, pa?, status?)`
Filtra faturas por cooperativa, PA e/ou status.

```typescript
// Faturas vencidas do PA Centro
const faturasVencidas = filtrarFaturas("JiCred", "PA Centro", "Vencida");
```

### `getPAsPorCooperativa(cooperativaNome)`
Retorna todos os PAs de uma cooperativa.

```typescript
// PAs da JiCred
const pasJiCred = getPAsPorCooperativa("JiCred");
// Retorna: [PA Centro, PA Norte, PA Sul, PA Leste, PA Oeste]
```

### `getEstatisticasGerais()`
Retorna estatísticas gerais do sistema.

```typescript
const stats = getEstatisticasGerais();
// Retorna: { totalCooperativas, totalPAs, totalCooperados, etc... }
```

---

## 📋 Uso nos Componentes

### Exemplo: Filtrar para usuário PA

```typescript
import { filtrarCooperados, filtrarCartoes } from './data/mockData';

// Para usuário PA Centro da JiCred
const cooperativa = "JiCred";
const pa = "PA Centro";

const cooperados = filtrarCooperados(cooperativa, pa); // 4 cooperados
const cartoes = filtrarCartoes(cooperativa, pa); // 4 cartões
```

### Exemplo: Listar PAs de uma cooperativa

```typescript
import { getPAsPorCooperativa } from './data/mockData';

const pasJiCred = getPAsPorCooperativa("JiCred");
// Resultado: 5 PAs da JiCred
```

---

## 🎯 Hierarquia de Acesso

| Tipo | Cooperativa | PA | Dados Visíveis |
|------|-------------|-----|----------------|
| **Admin** | Todas | Todos | Todos os dados (38.010 cooperados) |
| **Cooperativa JiCred** | JiCred (fixo) | Todos | Apenas JiCred (12.450 cooperados, 5 PAs) |
| **PA Centro** | JiCred (fixo) | PA Centro (fixo) | Apenas PA Centro (4 cooperados, 4 cartões) |

---

## 📊 Resumo Quantitativo

| Entidade | Total Geral | JiCred | PA Centro (JiCred) |
|----------|-------------|--------|---------------------|
| Cooperativas | 3 | 1 | 1 |
| PAs | 11 | 5 | 1 |
| Cooperados | 12 | 7 | 4 |
| Cartões | 11 | 6 | 4 |
| Transações | 12 | 7 | 5 |
| Faturas | 11 | 7 | 5 |
| Usuários | 7 | 3 | 1 |

---

## ✅ Validação dos Dados

**PA Centro (pa-central/pa-central):**
- ✅ Cooperativa: JiCred
- ✅ Cooperados: 4
  - Ana Beatriz Silva
  - Fernanda Lima Santos
  - Pedro Henrique Alves
  - Juliana Martins
- ✅ Cartões: 4
  - **** 6001 (Ativo)
  - **** 6002 (Ativo)
  - **** 6003 (Bloqueado)
  - **** 6004 (Ativo)
- ✅ Transações: 5
- ✅ Faturas: 5 (3 em aberto, 1 paga, 1 vencida)

---

**Arquivo criado em:** 17/12/2025  
**Última atualização:** 17/12/2025

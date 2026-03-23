# 📖 Exemplos de Uso dos Dados Mock

Este documento mostra como usar os dados mock nas páginas do sistema.

---

## 📋 EXEMPLO 1: Tabela de Cooperados

### Código da Página:

```typescript
import { cooperados, filtrarCooperados } from '../data/mockData';

type GestaoCooperadosProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
};

export function GestaoCooperados({
  isCooperativaUser,
  cooperativaNome,
  isPAUser,
  paNome
}: GestaoCooperadosProps) {
  
  // Filtrar cooperados baseado no tipo de usuário
  let cooperadosFiltrados = cooperados;
  
  if (isPAUser) {
    // Usuário PA vê apenas seu PA
    cooperadosFiltrados = filtrarCooperados(cooperativaNome, paNome);
  } else if (isCooperativaUser) {
    // Usuário Cooperativa vê todos os PAs da sua cooperativa
    cooperadosFiltrados = filtrarCooperados(cooperativaNome);
  }
  
  return (
    <div>
      <h1>Gestão de Cooperados</h1>
      <p>Exibindo {cooperadosFiltrados.length} cooperado(s)</p>
      
      <table>
        <thead>
          <tr>
            <th>Nome</th>
            <th>CPF</th>
            <th>Cooperativa</th>
            <th>PA</th>
            <th>Tipo</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {cooperadosFiltrados.map(cooperado => (
            <tr key={cooperado.id}>
              <td>{cooperado.nome}</td>
              <td>{cooperado.cpf}</td>
              <td>{cooperado.cooperativa}</td>
              <td>{cooperado.pa}</td>
              <td>
                <span className={cooperado.funcaoColor}>
                  {cooperado.funcao}
                </span>
              </td>
              <td>
                <span className="bg-green-100 text-green-700">
                  {cooperado.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Resultado para cada tipo de usuário:

| Usuário | Login | Cooperados Exibidos |
|---------|-------|---------------------|
| Admin | admin/admin | **12** cooperados (todos) |
| CoopCred | jicred/jicred | **7** cooperados (apenas CoopCred) |
| PA Norte | pa-central/pa-central | **4** cooperados (apenas PA Norte) |

---

## 💳 EXEMPLO 2: Tabela de Cartões

### Código da Página:

```typescript
import { cartoes, filtrarCartoes } from '../data/mockData';

type GestaoCartoesProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
};

export function GestaoCartoes({
  isCooperativaUser,
  cooperativaNome,
  isPAUser,
  paNome
}: GestaoCartoesProps) {
  
  // Filtrar cartões baseado no tipo de usuário
  let cartoesFiltrados = cartoes;
  
  if (isPAUser) {
    cartoesFiltrados = filtrarCartoes(cooperativaNome, paNome);
  } else if (isCooperativaUser) {
    cartoesFiltrados = filtrarCartoes(cooperativaNome);
  }
  
  // Calcular KPIs
  const cartoesAtivos = cartoesFiltrados.filter(c => c.status === "Ativo").length;
  const cartoesBloqueados = cartoesFiltrados.filter(c => c.bloqueado).length;
  const limiteTotal = cartoesFiltrados.reduce((sum, c) => sum + c.limiteTotal, 0);
  
  return (
    <div>
      {/* KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg">
          <h3>Cartões Ativos</h3>
          <p className="text-2xl">{cartoesAtivos}</p>
        </div>
        <div className="bg-white p-4 rounded-lg">
          <h3>Bloqueados</h3>
          <p className="text-2xl">{cartoesBloqueados}</p>
        </div>
        <div className="bg-white p-4 rounded-lg">
          <h3>Limite Total</h3>
          <p className="text-2xl">
            {limiteTotal.toLocaleString('pt-BR', { 
              style: 'currency', 
              currency: 'BRL' 
            })}
          </p>
        </div>
      </div>
      
      {/* Tabela */}
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Cartão</th>
            <th>Cooperado</th>
            <th>Cooperativa</th>
            <th>PA</th>
            <th>Limite Total</th>
            <th>Disponível</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {cartoesFiltrados.map(cartao => (
            <tr key={cartao.id}>
              <td>#{cartao.id}</td>
              <td>{cartao.numeroCartao}</td>
              <td>{cartao.cooperado}</td>
              <td>{cartao.cooperativa}</td>
              <td>{cartao.pa}</td>
              <td>
                {cartao.limiteTotal.toLocaleString('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                })}
              </td>
              <td>
                {cartao.limiteDisponivel.toLocaleString('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                })}
              </td>
              <td>
                <span className={cartao.statusColor}>
                  {cartao.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### KPIs para PA Centro (pa-central/pa-central):

| Métrica | Valor |
|---------|-------|
| Total de Cartões | 4 |
| Cartões Ativos | 3 |
| Cartões Bloqueados | 1 |
| Limite Total | R$ 30.500,00 |
| Limite Disponível | R$ 17.300,00 |

---

## 💰 EXEMPLO 3: Tabela de Transações

### Código da Página:

```typescript
import { transacoes, filtrarTransacoes } from '../data/mockData';

type TransacoesProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
};

export function Transacoes({
  isCooperativaUser,
  cooperativaNome,
  isPAUser,
  paNome
}: TransacoesProps) {
  
  // Filtrar transações
  let transacoesFiltradas = transacoes;
  
  if (isPAUser) {
    transacoesFiltradas = filtrarTransacoes(cooperativaNome, paNome);
  } else if (isCooperativaUser) {
    transacoesFiltradas = filtrarTransacoes(cooperativaNome);
  }
  
  // Calcular totais
  const totalTransacoes = transacoesFiltradas.length;
  const valorTotal = transacoesFiltradas
    .filter(t => t.status === "Aprovada")
    .reduce((sum, t) => sum + t.valor, 0);
  const aprovadas = transacoesFiltradas.filter(t => t.status === "Aprovada").length;
  
  return (
    <div>
      <h1>Transações</h1>
      
      {/* Resumo */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <h3>Total</h3>
          <p>{totalTransacoes}</p>
        </div>
        <div>
          <h3>Aprovadas</h3>
          <p>{aprovadas}</p>
        </div>
        <div>
          <h3>Valor Total</h3>
          <p>
            {valorTotal.toLocaleString('pt-BR', { 
              style: 'currency', 
              currency: 'BRL' 
            })}
          </p>
        </div>
      </div>
      
      {/* Tabela */}
      <table>
        <thead>
          <tr>
            <th>Data/Hora</th>
            <th>Cartão</th>
            <th>Cooperado</th>
            <th>Estabelecimento</th>
            <th>Categoria</th>
            <th>Valor</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transacoesFiltradas.map(trx => (
            <tr key={trx.id}>
              <td>{trx.data} {trx.hora}</td>
              <td>{trx.numeroCartao}</td>
              <td>{trx.cooperado}</td>
              <td>{trx.estabelecimento}</td>
              <td>{trx.categoria}</td>
              <td>
                {trx.valor.toLocaleString('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                })}
              </td>
              <td>
                <span className={trx.statusColor}>
                  {trx.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Resultado PA Centro:

| Métrica | Valor |
|---------|-------|
| Total de Transações | 5 |
| Aprovadas | 5 |
| Negadas | 0 |
| Valor Total | R$ 2.438,20 |

---

## 📄 EXEMPLO 4: Tabela de Faturas

### Código da Página:

```typescript
import { faturas, filtrarFaturas } from '../data/mockData';

type FaturasProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
};

export function Faturas({
  isCooperativaUser,
  cooperativaNome,
  isPAUser,
  paNome
}: FaturasProps) {
  
  // Filtrar faturas
  let faturasFiltradas = faturas;
  
  if (isPAUser) {
    faturasFiltradas = filtrarFaturas(cooperativaNome, paNome);
  } else if (isCooperativaUser) {
    faturasFiltradas = filtrarFaturas(cooperativaNome);
  }
  
  // Calcular totais
  const emAberto = faturasFiltradas.filter(f => f.status === "Em Aberto").length;
  const vencidas = faturasFiltradas.filter(f => f.status === "Vencida").length;
  const pagas = faturasFiltradas.filter(f => f.status === "Paga").length;
  const valorTotal = faturasFiltradas.reduce((sum, f) => sum + f.saldo, 0);
  
  return (
    <div>
      <h1>Faturas</h1>
      
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <div>
          <h3>Em Aberto</h3>
          <p>{emAberto}</p>
        </div>
        <div>
          <h3>Vencidas</h3>
          <p>{vencidas}</p>
        </div>
        <div>
          <h3>Pagas</h3>
          <p>{pagas}</p>
        </div>
        <div>
          <h3>Saldo Total</h3>
          <p>
            {valorTotal.toLocaleString('pt-BR', { 
              style: 'currency', 
              currency: 'BRL' 
            })}
          </p>
        </div>
      </div>
      
      {/* Tabela */}
      <table>
        <thead>
          <tr>
            <th>Fatura</th>
            <th>Cartão</th>
            <th>Cooperado</th>
            <th>Vencimento</th>
            <th>Valor Total</th>
            <th>Saldo</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {faturasFiltradas.map(fatura => (
            <tr key={fatura.id}>
              <td>{fatura.mesReferencia}</td>
              <td>{fatura.numeroCartao}</td>
              <td>{fatura.cooperado}</td>
              <td>{fatura.dataVencimento}</td>
              <td>
                {fatura.valorTotal.toLocaleString('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                })}
              </td>
              <td>
                {fatura.saldo.toLocaleString('pt-BR', { 
                  style: 'currency', 
                  currency: 'BRL' 
                })}
              </td>
              <td>
                <span className={fatura.statusColor}>
                  {fatura.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Resultado PA Centro:

| Métrica | Valor |
|---------|-------|
| Total de Faturas | 5 |
| Em Aberto | 3 |
| Vencidas | 1 |
| Pagas | 1 |
| Saldo Devedor | R$ 10.271,50 |

---

## 🏢 EXEMPLO 5: Tabela de Postos de Atendimento

### Código da Página:

```typescript
import { postos, getPAsPorCooperativa } from '../data/mockData';

type PostosProps = {
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
};

export function Postos({
  isCooperativaUser,
  cooperativaNome
}: PostosProps) {
  
  // Filtrar PAs
  const postosFiltrados = isCooperativaUser
    ? getPAsPorCooperativa(cooperativaNome!)
    : postos;
  
  return (
    <div>
      <h1>Postos de Atendimento</h1>
      <p>Total: {postosFiltrados.length} PA(s)</p>
      
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Nome</th>
            <th>Cooperativa</th>
            <th>Cidade/UF</th>
            <th>Responsável</th>
            <th>Cooperados</th>
            <th>Cartões</th>
            <th>Volume Mensal</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {postosFiltrados.map(posto => (
            <tr key={posto.id}>
              <td>{posto.codigo}</td>
              <td>{posto.nome}</td>
              <td>{posto.cooperativa}</td>
              <td>{posto.cidade}/{posto.estado}</td>
              <td>{posto.responsavel}</td>
              <td>{posto.totalCooperados}</td>
              <td>{posto.totalCartoes}</td>
              <td>{posto.volumeMensal}</td>
              <td>
                <span className="bg-green-100 text-green-700">
                  {posto.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

### Resultado JiCred:

| PA | Cooperados | Cartões | Volume Mensal |
|----|------------|---------|---------------|
| PA Centro | 3.240 | 2.180 | R$ 6.890.000,00 |
| PA Norte | 2.890 | 1.950 | R$ 5.120.000,00 |
| PA Sul | 2.670 | 1.820 | R$ 4.780.000,00 |
| PA Leste | 2.450 | 1.680 | R$ 4.230.000,00 |
| PA Oeste | 1.200 | 1.300 | R$ 2.430.000,00 |
| **TOTAL** | **12.450** | **8.930** | **R$ 23.450.000,00** |

---

## 📊 EXEMPLO 6: Estatísticas Gerais (Dashboard)

### Código da Página:

```typescript
import { getEstatisticasGerais } from '../data/mockData';

export function Dashboard() {
  const stats = getEstatisticasGerais();
  
  return (
    <div className="grid grid-cols-4 gap-4">
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Cooperativas</h3>
        <p className="text-3xl font-bold">{stats.totalCooperativas}</p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Postos de Atendimento</h3>
        <p className="text-3xl font-bold">{stats.totalPAs}</p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Cooperados</h3>
        <p className="text-3xl font-bold">{stats.totalCooperados}</p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Cartões Ativos</h3>
        <p className="text-3xl font-bold">{stats.cartoesAtivos}</p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Cartões Bloqueados</h3>
        <p className="text-3xl font-bold text-red-600">
          {stats.cartoesBloqueados}
        </p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Faturas em Aberto</h3>
        <p className="text-3xl font-bold text-blue-600">
          {stats.faturasEmAberto}
        </p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Faturas Vencidas</h3>
        <p className="text-3xl font-bold text-red-600">
          {stats.faturasVencidas}
        </p>
      </div>
      
      <div className="bg-white p-6 rounded-lg">
        <h3 className="text-gray-600">Total Transações</h3>
        <p className="text-3xl font-bold">{stats.totalTransacoes}</p>
      </div>
    </div>
  );
}
```

### Estatísticas Gerais:

```json
{
  "totalCooperativas": 3,
  "totalPAs": 11,
  "totalCooperados": 12,
  "totalCartoes": 11,
  "totalTransacoes": 12,
  "cartoesAtivos": 8,
  "cartoesBloqueados": 3,
  "faturasEmAberto": 8,
  "faturasVencidas": 2
}
```

---

## ✅ Checklist de Implementação

Ao usar os dados mock em uma página, certifique-se de:

- [ ] Importar as funções necessárias de `/data/mockData`
- [ ] Receber as props `isCooperativaUser`, `cooperativaNome`, `isPAUser`, `paNome`
- [ ] Aplicar filtros corretos baseado no tipo de usuário
- [ ] Calcular KPIs/totalizadores com os dados filtrados
- [ ] Formatar valores monetários com `toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })`
- [ ] Usar as classes CSS de cores (`statusColor`, `funcaoColor`) para badges
- [ ] Mostrar mensagem/banner quando `isPAUser=true`
- [ ] Testar com todos os tipos de login (admin, cooperativa, PA)

---

**Arquivo criado em:** 17/12/2025
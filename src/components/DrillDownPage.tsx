import { ArrowLeft } from 'iconsax-react';
import { DrillDownTable } from './DrillDownTable';
import { UserData } from '../utils/userData';
import { FilterState } from '../types';

type DrillDownPageProps = {
  title: string;
  type: string;
  onBack: () => void;
  filters: FilterState;
  isCooperativaUser?: boolean;
  cooperativaNome?: string;
  isPAUser?: boolean;
  paNome?: string;
  userData?: UserData | null;
};

// Função para gerar dados mockados consistentes
const generateMockData = (
  type: string, 
  count: number = 50, 
  cooperativaNome: string = '', 
  isPAUser: boolean = false, 
  paNome: string = ''
) => {
  const cooperados = ['João Silva', 'Maria Santos', 'Pedro Oliveira', 'Ana Costa', 'Carlos Souza', 'Juliana Lima', 'Roberto Alves', 'Fernanda Rocha'];
  const cooperativas = ['Crediserv', 'Coopsul', 'Unicred', 'Sicoob', 'JiCred'];
  const pas = isPAUser ? [paNome] : ['PA Centro', 'PA Norte', 'PA Oeste', 'PA 04', 'PA 05', 'PA 06', 'PA 07'];
  const tiposCartao = ['Essencial', 'Gold', 'Platinum', 'Black'];
  const bandeiras = ['Mastercard', 'Visa', 'Elo'];
  const status = ['Ativo', 'Inativo', 'Pendente', 'Bloqueado'];
  
  const data: any[] = [];
  
  for (let i = 0; i < count; i++) {
    const baseData = {
      id: (10000 + i).toString(),
      cooperado: cooperados[i % cooperados.length],
      cpf: `${String(100 + i).slice(-3)}.${String(200 + i).slice(-3)}.${String(300 + i).slice(-3)}-${String(10 + (i % 90)).padStart(2, '0')}`,
      cooperativa: cooperativaNome || cooperativas[i % cooperativas.length],
      pa: pas[i % pas.length],
      conta: `${String(10000 + i).slice(-5)}-${(i % 10)}`,
      tipoCartao: tiposCartao[i % tiposCartao.length],
      bandeira: bandeiras[i % bandeiras.length],
      status: status[i % status.length],
      mesReferencia: ['10/2024', '11/2024', '12/2024'][i % 3],
    };
    
    // Dados específicos por tipo
    switch (type) {
      case 'volume-transacionado':
        data.push({
          ...baseData,
          data: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          valor: `R$ ${(Math.random() * 5000 + 500).toFixed(2).replace('.', ',')}`,
          categoria: ['Compras', 'Alimentação', 'Transporte', 'Saúde'][i % 4],
          estabelecimento: ['Mercado ABC', 'Restaurante XYZ', 'Posto Shell', 'Farmácia Popular'][i % 4]
        });
        break;
        
      case 'ticket-medio':
        data.push({
          ...baseData,
          mes: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'][i % 12],
          ticketMedio: `R$ ${(Math.random() * 800 + 200).toFixed(2).replace('.', ',')}`,
          totalTransacoes: Math.floor(Math.random() * 50 + 10),
          volumeTotal: `R$ ${(Math.random() * 40000 + 5000).toFixed(2).replace('.', ',')}`
        });
        break;
        
      case 'limite-utilizado':
      case 'limite-disponivel':
        data.push({
          ...baseData,
          limiteTotal: `R$ ${(Math.random() * 10000 + 2000).toFixed(2).replace('.', ',')}`,
          limiteUtilizado: `R$ ${(Math.random() * 6000 + 1000).toFixed(2).replace('.', ',')}`,
          limiteDisponivel: `R$ ${(Math.random() * 4000 + 500).toFixed(2).replace('.', ',')}`,
          percentualUtilizado: `${(Math.random() * 60 + 20).toFixed(1)}%`
        });
        break;
        
      case 'cooperados-cartao-ativo':
        data.push({
          ...baseData,
          statusCartao: ['Ativo', 'Inativo', 'Pendente', 'Bloqueado'][i % 4],
          dataAtivacao: `${String(i % 28 + 1).padStart(2, '0')}/${String((i % 12) + 1).padStart(2, '0')}/2024`,
          ultimaTransacao: `${String((28 - i % 28)).padStart(2, '0')}/11/2024`,
          volumeMes: `R$ ${(Math.random() * 8000 + 1000).toFixed(2).replace('.', ',')}`,
          qtdTransacoes: Math.floor(Math.random() * 40 + 5)
        });
        break;
        
      case 'ativacao-novos-cartoes':
        data.push({
          ...baseData,
          dataEmissao: `${String(i % 28 + 1).padStart(2, '0')}/10/2024`,
          dataAtivacao: i % 4 !== 0 ? `${String(i % 28 + 1).padStart(2, '0')}/11/2024` : 'Não ativado',
          diasAteAtivacao: i % 4 !== 0 ? Math.floor(Math.random() * 15 + 1) : '-',
          statusAtivacao: i % 4 !== 0 ? 'Ativado' : 'Pendente'
        });
        break;
        
      case 'aderencia-programas-pay':
        data.push({
          ...baseData,
          wallet: ['Apple Pay', 'Google Pay', 'Samsung Pay'][i % 3],
          dataCadastro: `${String(i % 28 + 1).padStart(2, '0')}/${String((i % 12) + 1).padStart(2, '0')}/2024`,
          statusCadastro: i % 5 !== 0 ? 'Ativo' : 'Inativo',
          ultimoUso: i % 5 !== 0 ? `${String((28 - i % 28)).padStart(2, '0')}/11/2024` : 'Nunca usado'
        });
        break;
        
      case 'novos-cartoes-emitidos':
        data.push({
          ...baseData,
          bin: ['4532', '5412'][i % 2],
          dataEmissao: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          numeroCartao: `**** **** **** ${String(1000 + i).slice(-4)}`,
          statusEntrega: ['Entregue', 'Em trânsito', 'Aguardando retirada'][i % 3],
          dataEntrega: i % 3 === 0 ? `${String((i % 28) + 1).padStart(2, '0')}/11/2024` : '-'
        });
        break;
        
      case 'cancelamentos':
        data.push({
          ...baseData,
          dataCancelamento: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          motivoCancelamento: ['Solicitação do cliente', 'Perda/Roubo', 'Fraude', 'Inadimplência'][i % 4],
          tempoUso: `${Math.floor(Math.random() * 36 + 6)} meses`,
          volumeMedioMensal: `R$ ${(Math.random() * 3000 + 500).toFixed(2).replace('.', ',')}`
        });
        break;
        
      case 'faturas-abertas':
        data.push({
          ...baseData,
          mesReferencia: '11/2024',
          dataVencimento: `${String((i % 28) + 1).padStart(2, '0')}/12/2024`,
          valorFatura: `R$ ${(Math.random() * 8000 + 500).toFixed(2).replace('.', ',')}`,
          situacao: ['Em aberto', 'Vencendo hoje', 'A vencer'][i % 3]
        });
        break;
        
      case 'faturas-pagas':
        data.push({
          ...baseData,
          mesReferencia: ['10/2024', '09/2024', '08/2024'][i % 3],
          dataPagamento: `${String(i % 28 + 1).padStart(2, '0')}/${String((i % 3) + 10).padStart(2, '0')}/2024`,
          valorPago: `R$ ${(Math.random() * 8000 + 500).toFixed(2).replace('.', ',')}`,
          formaPagamento: ['Débito automático', 'Boleto', 'PIX', 'TED'][i % 4]
        });
        break;
        
      case 'faturas-vencidas':
        data.push({
          ...baseData,
          mesReferencia: ['10/2024', '09/2024', '08/2024'][i % 3],
          dataVencimento: `${String(i % 28 + 1).padStart(2, '0')}/${String((i % 3) + 10).padStart(2, '0')}/2024`,
          valorDevido: `R$ ${(Math.random() * 5000 + 300).toFixed(2).replace('.', ',')}`,
          diasAtraso: Math.floor(Math.random() * 60 + 1),
          multa: `R$ ${(Math.random() * 100 + 10).toFixed(2).replace('.', ',')}`
        });
        break;
        
      case 'chargebacks-quantidade':
      case 'chargebacks-valor':
        data.push({
          ...baseData,
          dataTransacao: `${String(i % 28 + 1).padStart(2, '0')}/${String((i % 3) + 9).padStart(2, '0')}/2024`,
          dataContestacao: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          valor: `R$ ${(Math.random() * 1500 + 50).toFixed(2).replace('.', ',')}`,
          motivo: ['Fraude', 'Produto não recebido', 'Cobrança duplicada', 'Valor incorreto'][i % 4],
          statusAnalise: ['Em análise', 'Aceito', 'Recusado'][i % 3]
        });
        break;
        
      case 'oportunidades-aberto':
        data.push({
          ...baseData,
          tipoOportunidade: ['Ativação', 'Upgrade', 'Reengajamento'][i % 3],
          score: Math.floor(Math.random() * 40 + 60),
          ultimaInteracao: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          potencialReceita: `R$ ${(Math.random() * 2000 + 500).toFixed(2).replace('.', ',')}`,
          statusAcao: ['Nova', 'Em contato', 'Aguardando retorno'][i % 3]
        });
        break;
        
      case 'propensao-upgrade':
        data.push({
          ...baseData,
          cartaoAtual: ['Essencial', 'Gold'][i % 2],
          cartaoSugerido: ['Gold', 'Platinum'][i % 2],
          scorePropensao: Math.floor(Math.random() * 30 + 70),
          volumeMedio: `R$ ${(Math.random() * 5000 + 2000).toFixed(2).replace('.', ',')}`,
          limiteAtual: `R$ ${(Math.random() * 5000 + 1000).toFixed(2).replace('.', ',')}`
        });
        break;
        
      case 'queda-repentina':
        data.push({
          ...baseData,
          volumeMesAnterior: `R$ ${(Math.random() * 5000 + 2000).toFixed(2).replace('.', ',')}`,
          volumeMesAtual: `R$ ${(Math.random() * 1000 + 100).toFixed(2).replace('.', ',')}`,
          percentualQueda: `-${(Math.random() * 60 + 40).toFixed(1)}%`,
          ultimaTransacao: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          diasSemUso: Math.floor(Math.random() * 20 + 5)
        });
        break;
        
      case 'solicitacoes-pendentes':
        data.push({
          ...baseData,
          dataSolicitacao: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          tipoSolicitacao: ['Novo cartão', '2ª via', 'Upgrade', 'Adicional'][i % 4],
          statusAnalise: ['Aguardando documentação', 'Em análise', 'Aprovado'][i % 3],
          analista: ['Carlos M.', 'Ana P.', 'Roberto S.'][i % 3]
        });
        break;
        
      case 'cartoes-bloqueados':
        data.push({
          ...baseData,
          dataBloqueio: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          motivoBloqueio: ['Suspeita de fraude', 'Solicitação do cliente', 'Perda/Roubo'][i % 3],
          statusDesbloqueio: ['Bloqueado', 'Análise desbloqueio'][i % 2]
        });
        break;
        
      case 'cartoes-desbloqueados':
        data.push({
          ...baseData,
          dataDesbloqueio: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          diasBloqueado: Math.floor(Math.random() * 15 + 1),
          motivoDesbloqueio: ['Análise concluída', 'Solicitação cliente', 'Cartão encontrado'][i % 3]
        });
        break;
        
      case 'cartoes-virtuais-criados':
        data.push({
          ...baseData,
          dataCriacao: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          finalidade: ['Compras online', 'Assinaturas', 'Testes', 'Uso temporário'][i % 4],
          statusVirtual: ['Ativo', 'Expirado'][i % 2],
          transacoesRealizadas: Math.floor(Math.random() * 10 + 1)
        });
        break;
        
      case 'cartoes-vencimento':
        data.push({
          ...baseData,
          dataVencimento: `${String((i % 12) + 1).padStart(2, '0')}/2025`,
          diasAteVencimento: Math.floor(Math.random() * 90 + 1),
          statusRenovacao: ['Renovação automática', 'Aguardando confirmação', 'Não renovar'][i % 3],
          enderecoAtualizado: i % 3 === 0 ? 'Sim' : 'Não'
        });
        break;
        
      case 'entregas-pendentes':
        data.push({
          ...baseData,
          dataPostagem: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          codigoRastreio: `BR${String(100000000 + i).slice(0, 11)}`,
          statusEntrega: ['Em trânsito', 'Aguardando retirada', 'Tentativa de entrega'][i % 3],
          diasEmTransito: Math.floor(Math.random() * 10 + 1)
        });
        break;
        
      case 'servico-seguro':
      case 'servico-sms':
      case 'outros-servicos':
        data.push({
          ...baseData,
          servico: type === 'servico-seguro' ? 'Seguro Cartão' : type === 'servico-sms' ? 'SMS Transações' : ['Proteção Compra', 'Assistência 24h', 'Cashback'][i % 3],
          dataAdesao: `${String(i % 28 + 1).padStart(2, '0')}/${String((i % 12) + 1).padStart(2, '0')}/2024`,
          valorMensal: `R$ ${(Math.random() * 30 + 5).toFixed(2).replace('.', ',')}`,
          statusServico: i % 10 !== 0 ? 'Ativo' : 'Cancelado'
        });
        break;
        
      case 'acessos-mes':
      case 'acessos-cooperado':
        data.push({
          ...baseData,
          dataAcesso: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          aeroporto: ['GRU - Guarulhos', 'GIG - Galeão', 'CGH - Congonhas', 'BSB - Brasília'][i % 4],
          sala: ['VIP Lounge', 'Executive', 'Premium'][i % 3],
          acompanhantes: Math.floor(Math.random() * 3),
          custoPorPessoa: 'R$ 150,00'
        });
        break;
        
      case 'custos-gerados':
        data.push({
          ...baseData,
          mes: ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV'][i % 11],
          totalAcessos: Math.floor(Math.random() * 20 + 5),
          custoTotal: `R$ ${(Math.random() * 5000 + 1000).toFixed(2).replace('.', ',')}`,
          custoPorAcesso: 'R$ 150,00'
        });
        break;
        
      case 'cooperados-ativos-limite':
        data.push({
          ...baseData,
          ultimaTransacao: `${String((28 - i % 28)).padStart(2, '0')}/11/2024`,
          frequenciaUso: ['Diária', 'Semanal', 'Mensal'][i % 3],
          volumeMensal: `R$ ${(Math.random() * 8000 + 1000).toFixed(2).replace('.', ',')}`,
          categoria: ['Alto uso', 'Médio uso'][i % 2]
        });
        break;
        
      case 'cooperados-proximo-limite':
        data.push({
          ...baseData,
          limiteTotal: `R$ ${(Math.random() * 5000 + 2000).toFixed(2).replace('.', ',')}`,
          limiteUtilizado: `R$ ${(Math.random() * 2000 + 1800).toFixed(2).replace('.', ',')}`,
          percentualUtilizado: `${(Math.random() * 10 + 90).toFixed(1)}%`,
          limiteDisponivel: `R$ ${(Math.random() * 500 + 50).toFixed(2).replace('.', ',')}`,
          alertaGatilho: 'Sim'
        });
        break;
        
      case 'registros-abertos':
        data.push({
          ...baseData,
          dataAbertura: `${String(i % 28 + 1).padStart(2, '0')}/11/2024`,
          tipoContestacao: ['Compra não reconhecida', 'Valor incorreto', 'Produto não entregue'][i % 3],
          valorContestado: `R$ ${(Math.random() * 2000 + 100).toFixed(2).replace('.', ',')}`,
          statusProcesso: ['Em análise', 'Aguardando documentação', 'Devolvida ao cooperado'][i % 3],
          prazoResolucao: `${Math.floor(Math.random() * 30 + 5)} dias`
        });
        break;
        
      case 'roi-cobranca':
        const valorOriginal = Math.random() * 5000 + 1000;
        const custos = Math.random() * 500 + 100;
        const valorTotal = valorOriginal + custos;
        const percentualAcrescimo = ((custos / valorOriginal) * 100);
        
        data.push({
          ...baseData,
          valorOriginal: `R$ ${valorOriginal.toFixed(2).replace('.', ',')}`,
          custos: `R$ ${custos.toFixed(2).replace('.', ',')}`,
          valorTotal: `R$ ${valorTotal.toFixed(2).replace('.', ',')}`,
          percentualAcrescimo: `${percentualAcrescimo.toFixed(2)}%`
        });
        break;
        
      default:
        data.push({
          ...baseData,
          info: `Dado ${i + 1}`,
          valor: `R$ ${(Math.random() * 1000).toFixed(2).replace('.', ',')}`
        });
    }
  }
  
  return data;
};

export function DrillDownPage({ title, type, onBack, filters, isCooperativaUser, cooperativaNome, isPAUser, paNome, userData }: DrillDownPageProps) {
  const mockData = generateMockData(type, 100, cooperativaNome, isPAUser, paNome);
  
  // Definir colunas baseadas no tipo
  const getColumns = () => {
    const baseColumns = [
      { key: 'cooperado', label: 'Cooperado' },
      { key: 'cooperativa', label: 'Cooperativa' },
      { key: 'pa', label: 'PA' },
    ];
    
    switch (type) {
      case 'volume-transacionado':
        return [
          ...baseColumns,
          { key: 'data', label: 'Data' },
          { key: 'valor', label: 'Valor' },
          { key: 'categoria', label: 'Categoria' },
          { key: 'estabelecimento', label: 'Estabelecimento' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'ticket-medio':
        return [
          ...baseColumns,
          { key: 'mes', label: 'Mês' },
          { key: 'ticketMedio', label: 'Ticket Médio' },
          { key: 'totalTransacoes', label: 'Transações' },
          { key: 'volumeTotal', label: 'Volume Total' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'limite-utilizado':
      case 'limite-disponivel':
        return [
          ...baseColumns,
          { key: 'limiteTotal', label: 'Limite Total' },
          { key: 'limiteUtilizado', label: 'Utilizado' },
          { key: 'limiteDisponivel', label: 'Disponível' },
          { key: 'percentualUtilizado', label: '%' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'cooperados-cartao-ativo':
        return [
          ...baseColumns,
          { key: 'statusCartao', label: 'Status' },
          { key: 'dataAtivacao', label: 'Data Ativação' },
          { key: 'ultimaTransacao', label: 'Última Transação' },
          { key: 'volumeMes', label: 'Volume Mês' },
          { key: 'qtdTransacoes', label: 'Qtd Transações' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'ativacao-novos-cartoes':
        return [
          ...baseColumns,
          { key: 'dataEmissao', label: 'Data Emissão' },
          { key: 'dataAtivacao', label: 'Data Ativação' },
          { key: 'diasAteAtivacao', label: 'Dias' },
          { key: 'statusAtivacao', label: 'Status' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'aderencia-programas-pay':
        return [
          ...baseColumns,
          { key: 'wallet', label: 'Wallet' },
          { key: 'dataCadastro', label: 'Data Cadastro' },
          { key: 'statusCadastro', label: 'Status' },
          { key: 'ultimoUso', label: 'Último Uso' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'cancelamentos':
        return [
          ...baseColumns,
          { key: 'dataCancelamento', label: 'Data Cancelamento' },
          { key: 'motivoCancelamento', label: 'Motivo' },
          { key: 'tempoUso', label: 'Tempo de Uso' },
          { key: 'volumeMedioMensal', label: 'Volume Médio' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'faturas-abertas':
        return [
          ...baseColumns,
          { key: 'mesReferencia', label: 'Mês Ref.' },
          { key: 'dataVencimento', label: 'Vencimento' },
          { key: 'valorFatura', label: 'Valor' },
          { key: 'situacao', label: 'Situação' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'faturas-pagas':
        return [
          ...baseColumns,
          { key: 'mesReferencia', label: 'Mês Ref.' },
          { key: 'dataPagamento', label: 'Data Pagamento' },
          { key: 'valorPago', label: 'Valor' },
          { key: 'formaPagamento', label: 'Forma Pgto' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'faturas-vencidas':
        return [
          ...baseColumns,
          { key: 'mesReferencia', label: 'Mês Ref.' },
          { key: 'dataVencimento', label: 'Vencimento' },
          { key: 'valorDevido', label: 'Valor Devido' },
          { key: 'diasAtraso', label: 'Dias Atraso' },
          { key: 'multa', label: 'Multa' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'chargebacks-quantidade':
      case 'chargebacks-valor':
        return [
          ...baseColumns,
          { key: 'dataTransacao', label: 'Data Transação' },
          { key: 'dataContestacao', label: 'Data Contestação' },
          { key: 'valor', label: 'Valor' },
          { key: 'motivo', label: 'Motivo' },
          { key: 'statusAnalise', label: 'Status' }
        ];
        
      case 'oportunidades-aberto':
        return [
          ...baseColumns,
          { key: 'tipoOportunidade', label: 'Tipo Oportunidade' },
          { key: 'score', label: 'Score' },
          { key: 'ultimaInteracao', label: 'Última Interação' },
          { key: 'potencialReceita', label: 'Potencial Receita' },
          { key: 'statusAcao', label: 'Status' }
        ];
        
      case 'propensao-upgrade':
        return [
          ...baseColumns,
          { key: 'cartaoAtual', label: 'Cartão Atual' },
          { key: 'cartaoSugerido', label: 'Cartão Sugerido' },
          { key: 'scorePropensao', label: 'Score' },
          { key: 'volumeMedio', label: 'Volume Médio' },
          { key: 'limiteAtual', label: 'Limite Atual' }
        ];
        
      case 'queda-repentina':
        return [
          ...baseColumns,
          { key: 'volumeMesAnterior', label: 'Volume Mês Anterior' },
          { key: 'volumeMesAtual', label: 'Volume Mês Atual' },
          { key: 'percentualQueda', label: '% Queda' },
          { key: 'ultimaTransacao', label: 'Última Transação' },
          { key: 'diasSemUso', label: 'Dias sem Uso' }
        ];
        
      case 'solicitacoes-pendentes':
        return [
          ...baseColumns,
          { key: 'dataSolicitacao', label: 'Data Solicitação' },
          { key: 'tipoSolicitacao', label: 'Tipo' },
          { key: 'statusAnalise', label: 'Status' },
          { key: 'analista', label: 'Analista' }
        ];
        
      case 'cartoes-bloqueados':
        return [
          ...baseColumns,
          { key: 'dataBloqueio', label: 'Data Bloqueio' },
          { key: 'motivoBloqueio', label: 'Motivo' },
          { key: 'statusDesbloqueio', label: 'Status' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'cartoes-desbloqueados':
        return [
          ...baseColumns,
          { key: 'dataDesbloqueio', label: 'Data Desbloqueio' },
          { key: 'diasBloqueado', label: 'Dias Bloqueado' },
          { key: 'motivoDesbloqueio', label: 'Motivo' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'cartoes-virtuais-criados':
        return [
          ...baseColumns,
          { key: 'dataCriacao', label: 'Data Criação' },
          { key: 'finalidade', label: 'Finalidade' },
          { key: 'statusVirtual', label: 'Status' },
          { key: 'transacoesRealizadas', label: 'Transações' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'cartoes-vencimento':
        return [
          ...baseColumns,
          { key: 'dataVencimento', label: 'Data Vencimento' },
          { key: 'diasAteVencimento', label: 'Dias até Vencimento' },
          { key: 'statusRenovacao', label: 'Status Renovação' },
          { key: 'enderecoAtualizado', label: 'Endereço Atualizado' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'servico-seguro':
      case 'servico-sms':
      case 'outros-servicos':
        return [
          ...baseColumns,
          { key: 'servico', label: 'Serviço' },
          { key: 'dataAdesao', label: 'Data Adesão' },
          { key: 'valorMensal', label: 'Valor Mensal' },
          { key: 'statusServico', label: 'Status' }
        ];
        
      case 'acessos-mes':
      case 'acessos-cooperado':
        return [
          ...baseColumns,
          { key: 'dataAcesso', label: 'Data Acesso' },
          { key: 'aeroporto', label: 'Aeroporto' },
          { key: 'sala', label: 'Sala' },
          { key: 'acompanhantes', label: 'Acompanhantes' },
          { key: 'custoPorPessoa', label: 'Custo/Pessoa' }
        ];
        
      case 'custos-gerados':
        return [
          ...baseColumns,
          { key: 'mes', label: 'Mês' },
          { key: 'totalAcessos', label: 'Total Acessos' },
          { key: 'custoTotal', label: 'Custo Total' },
          { key: 'custoPorAcesso', label: 'Custo/Acesso' }
        ];
        
      case 'cooperados-ativos-limite':
        return [
          ...baseColumns,
          { key: 'ultimaTransacao', label: 'Última Transação' },
          { key: 'frequenciaUso', label: 'Frequência' },
          { key: 'volumeMensal', label: 'Volume Mensal' },
          { key: 'categoria', label: 'Categoria' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'cooperados-proximo-limite':
        return [
          ...baseColumns,
          { key: 'limiteTotal', label: 'Limite Total' },
          { key: 'limiteUtilizado', label: 'Utilizado' },
          { key: 'percentualUtilizado', label: '% Utilizado' },
          { key: 'limiteDisponivel', label: 'Disponível' },
          { key: 'alertaGatilho', label: 'Alerta' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'registros-abertos':
        return [
          ...baseColumns,
          { key: 'dataAbertura', label: 'Data Abertura' },
          { key: 'tipoContestacao', label: 'Tipo' },
          { key: 'valorContestado', label: 'Valor' },
          { key: 'statusProcesso', label: 'Status' },
          { key: 'prazoResolucao', label: 'Prazo' }
        ];
        
      case 'novos-cartoes-emitidos':
        return [
          { key: 'cooperado', label: 'Cooperado' },
          { key: 'cooperativa', label: 'Cooperativa' },
          { key: 'pa', label: 'PA' },
          { key: 'bin', label: 'BIN' },
          { key: 'dataEmissao', label: 'Data Emissão' },
          { key: 'numeroCartao', label: 'Número Cartão' },
          { key: 'statusEntrega', label: 'Status' },
          { key: 'dataEntrega', label: 'Data Entrega' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'entregas-pendentes':
        return [
          { key: 'cooperado', label: 'Cooperado' },
          { key: 'cooperativa', label: 'Cooperativa' },
          { key: 'pa', label: 'PA' },
          { key: 'dataPostagem', label: 'Data Postagem' },
          { key: 'codigoRastreio', label: 'Código Rastreio' },
          { key: 'statusEntrega', label: 'Status' },
          { key: 'diasEmTransito', label: 'Dias em Trânsito' },
          { key: 'tipoCartao', label: 'Tipo' }
        ];
        
      case 'roi-cobranca':
        return [
          ...baseColumns,
          { key: 'tipoCartao', label: 'Tipo de Cartão' },
          { key: 'status', label: 'Status' },
          { key: 'mesReferencia', label: 'Mês Referência' },
          { key: 'valorOriginal', label: 'Valor Original' },
          { key: 'custos', label: 'Custos' },
          { key: 'valorTotal', label: 'Valor Total' },
          { key: 'percentualAcrescimo', label: '% Acréscimo' }
        ];
        
      default:
        return Object.keys(mockData[0] || {})
          .filter(key => key !== 'id' && key !== 'cpf' && key !== 'conta')
          .map(key => ({
            key,
            label: key.charAt(0).toUpperCase() + key.slice(1)
          }));
    }
  };

  const handleExport = () => {
    alert('Exportação iniciada! O arquivo será baixado em instantes.');
  };

  // Get user info from userData
  const userName = userData?.nomeCompleto || 'Usuário';
  const userInitials = userData?.iniciais || 'US';
  const getUserOrganization = () => {
    if (userData?.tipo === 'master') {
      return 'Master';
    } else if (userData?.tipo === 'pa' && paNome) {
      return `${paNome}${cooperativaNome ? ` - ${cooperativaNome}` : ''}`;
    } else if (userData?.tipo === 'cooperativa' && cooperativaNome) {
      return cooperativaNome;
    } else {
      return 'Central';
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Header */}
      <div className="fixed top-0 left-64 right-0 bg-[#F5F7FA] z-40 px-8 py-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Voltar</span>
          </button>
          <h1 className="text-gray-900">{title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
            <span className="text-gray-600 text-sm">{userInitials}</span>
          </div>
          <div className="text-left">
            <p className="text-[#364153]">{userName}</p>
            <p className="text-[#6a7282] text-sm">{getUserOrganization()}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pt-28 space-y-6 w-full">
        {/* Tabela de dados detalhados */}
        <DrillDownTable
          title={`Listagem Completa - ${title}`}
          columns={getColumns()}
          data={mockData}
          onExport={handleExport}
          isCooperativaUser={isCooperativaUser}
        />
      </div>
    </div>
  );
}
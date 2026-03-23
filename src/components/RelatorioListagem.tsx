import { CloseCircle, DocumentDownload, Filter, SearchNormal1, Calendar } from 'iconsax-react';
import { useState } from 'react';

type RelatorioListagemProps = {
  nomeRelatorio: string;
  onClose: () => void;
};

export function RelatorioListagem({ nomeRelatorio, onClose }: RelatorioListagemProps) {
  const [selectedFormat, setSelectedFormat] = useState('XLS');
  const [searchTerm, setSearchTerm] = useState('');

  // Dados fictícios baseados no tipo de relatório
  const getDadosRelatorio = () => {
    if (nomeRelatorio.includes('saques no crédito')) {
      return [
        { nome: 'João Silva Santos', cpf: '123.456.789-01', conta: '12345-6', cartao: '****1234', data: '15/01/2024', tipo: 'À Vista', valor: 'R$ 1.500,00', parcelas: '1', juros: 'R$ 0,00', iof: 'R$ 0,38' },
        { nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', conta: '23456-7', cartao: '****5678', data: '18/01/2024', tipo: 'Parcelado', valor: 'R$ 3.000,00', parcelas: '6', juros: 'R$ 450,00', iof: 'R$ 1,14' },
        { nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', conta: '34567-8', cartao: '****9012', data: '20/01/2024', tipo: 'À Vista', valor: 'R$ 800,00', parcelas: '1', juros: 'R$ 0,00', iof: 'R$ 0,20' },
        { nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', conta: '45678-9', cartao: '****3456', data: '22/01/2024', tipo: 'Parcelado', valor: 'R$ 5.000,00', parcelas: '12', juros: 'R$ 1.200,00', iof: 'R$ 1,90' },
        { nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', conta: '56789-0', cartao: '****7890', data: '25/01/2024', tipo: 'À Vista', valor: 'R$ 2.200,00', parcelas: '1', juros: 'R$ 0,00', iof: 'R$ 0,56' }
      ];
    }

    if (nomeRelatorio.includes('Transações na Função Crédito')) {
      return [
        { nome: 'João Silva Santos', cpf: '123.456.789-01', cartao: '****1234', produto: 'Gold', data: '15/01/2024', hora: '14:32', valor: 'R$ 350,00', estabelecimento: 'Magazine Luiza - São Paulo/SP', nsu: '123456789', resultado: 'Aprovada' },
        { nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', cartao: '****5678', produto: 'Platinum', data: '15/01/2024', hora: '16:45', valor: 'R$ 1.200,00', estabelecimento: 'Decathlon - Campinas/SP', nsu: '987654321', resultado: 'Aprovada' },
        { nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', cartao: '****9012', produto: 'Essencial', data: '16/01/2024', hora: '10:15', valor: 'R$ 85,00', estabelecimento: 'Uber - São Paulo/SP', nsu: '456123789', resultado: 'Aprovada' },
        { nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', cartao: '****3456', produto: 'Gold', data: '16/01/2024', hora: '18:22', valor: 'R$ 450,00', estabelecimento: 'Renner - Ribeirão Preto/SP', nsu: '321987654', resultado: 'Aprovada' },
        { nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', cartao: '****7890', produto: 'Platinum', data: '17/01/2024', hora: '12:05', valor: 'R$ 2.300,00', estabelecimento: 'Fast Shop - São Paulo/SP', nsu: '789456123', resultado: 'Aprovada' }
      ];
    }

    if (nomeRelatorio.includes('Transações na Função Débito')) {
      return [
        { nome: 'João Silva Santos', cpf: '123.456.789-01', cartao: '****1234', produto: 'Gold', data: '15/01/2024', hora: '08:15', valor: 'R$ 45,00', estabelecimento: 'Padaria Pão Quente - São Paulo/SP', nsu: '111222333', resultado: 'Aprovada' },
        { nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', cartao: '****5678', produto: 'Platinum', data: '15/01/2024', hora: '12:30', valor: 'R$ 280,00', estabelecimento: 'Carrefour - Campinas/SP', nsu: '444555666', resultado: 'Aprovada' },
        { nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', cartao: '****9012', produto: 'Essencial', data: '15/01/2024', hora: '19:45', valor: 'R$ 120,00', estabelecimento: 'Posto Ipiranga - São Paulo/SP', nsu: '777888999', resultado: 'Aprovada' },
        { nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', cartao: '****3456', produto: 'Gold', data: '16/01/2024', hora: '11:20', valor: 'R$ 95,00', estabelecimento: 'Farmácia São Paulo - Ribeirão Preto/SP', nsu: '123321456', resultado: 'Aprovada' },
        { nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', cartao: '****7890', produto: 'Platinum', data: '16/01/2024', hora: '20:10', valor: 'R$ 180,00', estabelecimento: 'iFood - São Paulo/SP', nsu: '654987321', resultado: 'Aprovada' }
      ];
    }

    if (nomeRelatorio.includes('Coobrigações') || nomeRelatorio.includes('CB117')) {
      return [
        { cooperativa: '0854', cpf: '123.456.789-01', contaCartao: '100001234567', cadastro: '15/03/2023', tipoSaldo: 'Rotativo', taxaJuros: '9,99%', vencimento: '05/02/2024', saldo: 'R$ 2.850,00', cet: '12,45%', cosif: '16001234' },
        { cooperativa: '0854', cpf: '987.654.321-09', contaCartao: '100007890123', cadastro: '22/05/2023', tipoSaldo: 'Parcelado', taxaJuros: '5,49%', vencimento: '10/02/2024', saldo: 'R$ 5.600,00', cet: '7,89%', cosif: '16001234' },
        { cooperativa: '0854', cpf: '456.789.123-45', contaCartao: '100004567890', cadastro: '10/07/2023', tipoSaldo: 'À Vista', taxaJuros: '0,00%', vencimento: '15/02/2024', saldo: 'R$ 1.200,00', cet: '0,00%', cosif: '16001234' },
        { cooperativa: '0854', cpf: '321.654.987-12', contaCartao: '100009876543', cadastro: '05/09/2023', tipoSaldo: 'Rotativo', taxaJuros: '9,99%', vencimento: '20/02/2024', saldo: 'R$ 3.450,00', cet: '12,45%', cosif: '16001234' },
        { cooperativa: '0854', cpf: '789.123.456-78', contaCartao: '100006543210', cadastro: '18/11/2023', tipoSaldo: 'Parcelado', taxaJuros: '5,49%', vencimento: '25/02/2024', saldo: 'R$ 8.900,00', cet: '7,89%', cosif: '16001234' }
      ];
    }

    if (nomeRelatorio.includes('Despesas')) {
      return [
        { cooperativa: '0854', nome: 'João Silva Santos', cpf: '123.456.789-01', cartao: '****1234', produto: 'Gold', mesRef: '01/2024', valorCompra: 'R$ 4.500,00', despesaEmissao: 'R$ 12,00', despesaLogistica: 'R$ 8,00', despesaBandeira: 'R$ 18,00', despesaProcessamento: 'R$ 22,00', totalDespesas: 'R$ 60,00' },
        { cooperativa: '0854', nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', cartao: '****5678', produto: 'Platinum', mesRef: '01/2024', valorCompra: 'R$ 12.800,00', despesaEmissao: 'R$ 15,00', despesaLogistica: 'R$ 10,00', despesaBandeira: 'R$ 35,00', despesaProcessamento: 'R$ 45,00', totalDespesas: 'R$ 105,00' },
        { cooperativa: '0854', nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', cartao: '****9012', produto: 'Essencial', mesRef: '01/2024', valorCompra: 'R$ 1.200,00', despesaEmissao: 'R$ 8,00', despesaLogistica: 'R$ 5,00', despesaBandeira: 'R$ 10,00', despesaProcessamento: 'R$ 15,00', totalDespesas: 'R$ 38,00' },
        { cooperativa: '0854', nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', cartao: '****3456', produto: 'Gold', mesRef: '01/2024', valorCompra: 'R$ 8.900,00', despesaEmissao: 'R$ 12,00', despesaLogistica: 'R$ 8,00', despesaBandeira: 'R$ 28,00', despesaProcessamento: 'R$ 35,00', totalDespesas: 'R$ 83,00' },
        { cooperativa: '0854', nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', cartao: '****7890', produto: 'Platinum', mesRef: '01/2024', valorCompra: 'R$ 15.600,00', despesaEmissao: 'R$ 15,00', despesaLogistica: 'R$ 10,00', despesaBandeira: 'R$ 42,00', despesaProcessamento: 'R$ 55,00', totalDespesas: 'R$ 122,00' }
      ];
    }

    if (nomeRelatorio.includes('Receitas')) {
      return [
        { cooperativa: '0854', nome: 'João Silva Santos', cpf: '123.456.789-01', cartao: '****1234', produto: 'Gold', mesRef: '01/2024', valorCompra: 'R$ 4.500,00', receitaIntercambio: 'R$ 45,00', receitaAnuidade: 'R$ 150,00', receitaJuros: 'R$ 0,00', receitaMulta: 'R$ 0,00', totalReceitas: 'R$ 195,00' },
        { cooperativa: '0854', nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', cartao: '****5678', produto: 'Platinum', mesRef: '01/2024', valorCompra: 'R$ 12.800,00', receitaIntercambio: 'R$ 128,00', receitaAnuidade: 'R$ 400,00', receitaJuros: 'R$ 85,00', receitaMulta: 'R$ 0,00', totalReceitas: 'R$ 613,00' },
        { cooperativa: '0854', nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', cartao: '****9012', produto: 'Essencial', mesRef: '01/2024', valorCompra: 'R$ 1.200,00', receitaIntercambio: 'R$ 12,00', receitaAnuidade: 'R$ 0,00', receitaJuros: 'R$ 0,00', receitaMulta: 'R$ 0,00', totalReceitas: 'R$ 12,00' },
        { cooperativa: '0854', nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', cartao: '****3456', produto: 'Gold', mesRef: '01/2024', valorCompra: 'R$ 8.900,00', receitaIntercambio: 'R$ 89,00', receitaAnuidade: 'R$ 150,00', receitaJuros: 'R$ 45,00', receitaMulta: 'R$ 15,00', totalReceitas: 'R$ 299,00' },
        { cooperativa: '0854', nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', cartao: '****7890', produto: 'Platinum', mesRef: '01/2024', valorCompra: 'R$ 15.600,00', receitaIntercambio: 'R$ 156,00', receitaAnuidade: 'R$ 400,00', receitaJuros: 'R$ 120,00', receitaMulta: 'R$ 0,00', totalReceitas: 'R$ 676,00' }
      ];
    }

    if (nomeRelatorio.includes('limites Cooperativas')) {
      return [
        { numCoop: '0854', nomeCoop: 'Cooperativa Central Credisis', risco: 'A', limiteOutorgado: 'R$ 50.000.000,00', limiteUtilizado: 'R$ 38.500.000,00', saldoDevedor: 'R$ 32.400.000,00', garantiaExigida: 'R$ 42.000.000,00', valorAportado: 'R$ 45.800.000,00', superavit: 'R$ 3.800.000,00', utilizacao: '77,0%' },
        { numCoop: '0721', nomeCoop: 'Cooperativa Sudeste', risco: 'B', limiteOutorgado: 'R$ 25.000.000,00', limiteUtilizado: 'R$ 18.200.000,00', saldoDevedor: 'R$ 15.600.000,00', garantiaExigida: 'R$ 20.000.000,00', valorAportado: 'R$ 21.500.000,00', superavit: 'R$ 1.500.000,00', utilizacao: '72,8%' },
        { numCoop: '0589', nomeCoop: 'Cooperativa Regional Norte', risco: 'A', limiteOutorgado: 'R$ 35.000.000,00', limiteUtilizado: 'R$ 22.800.000,00', saldoDevedor: 'R$ 19.400.000,00', garantiaExigida: 'R$ 28.000.000,00', valorAportado: 'R$ 30.200.000,00', superavit: 'R$ 2.200.000,00', utilizacao: '65,1%' },
        { numCoop: '0432', nomeCoop: 'Cooperativa Centro-Oeste', risco: 'B', limiteOutorgado: 'R$ 18.000.000,00', limiteUtilizado: 'R$ 14.500.000,00', saldoDevedor: 'R$ 12.200.000,00', garantiaExigida: 'R$ 15.000.000,00', valorAportado: 'R$ 16.800.000,00', superavit: 'R$ 1.800.000,00', utilizacao: '80,6%' },
        { numCoop: '0298', nomeCoop: 'Cooperativa Sul', risco: 'A', limiteOutorgado: 'R$ 42.000.000,00', limiteUtilizado: 'R$ 28.900.000,00', saldoDevedor: 'R$ 24.300.000,00', garantiaExigida: 'R$ 32.000.000,00', valorAportado: 'R$ 35.600.000,00', superavit: 'R$ 3.600.000,00', utilizacao: '68,8%' }
      ];
    }

    if (nomeRelatorio.includes('cartões virtuais')) {
      return [
        { nome: 'João Silva Santos', cpf: '123.456.789-01', cartao: '****1234', produto: 'Gold', dataCriacao: '10/01/2024', dataExpiracao: '10/02/2024', motivo: 'Compra Online', qtdGerados: '3', dispositivo: 'App Mobile', limiteDisponivel: 'R$ 5.000,00', valorUtilizado: 'R$ 350,00', estabelecimento: 'Magazine Luiza', numAutorizacao: 'AUTH123456' },
        { nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', cartao: '****5678', produto: 'Platinum', dataCriacao: '12/01/2024', dataExpiracao: '12/02/2024', motivo: 'Assinatura Streaming', qtdGerados: '5', dispositivo: 'Web Browser', limiteDisponivel: 'R$ 15.000,00', valorUtilizado: 'R$ 89,90', estabelecimento: 'Netflix', numAutorizacao: 'AUTH789012' },
        { nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', cartao: '****9012', produto: 'Essencial', dataCriacao: '15/01/2024', dataExpiracao: '15/02/2024', motivo: 'Compra Online', qtdGerados: '1', dispositivo: 'App Mobile', limiteDisponivel: 'R$ 2.000,00', valorUtilizado: 'R$ 120,00', estabelecimento: 'Mercado Livre', numAutorizacao: 'AUTH345678' },
        { nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', cartao: '****3456', produto: 'Gold', dataCriacao: '18/01/2024', dataExpiracao: '18/02/2024', motivo: 'Segurança', qtdGerados: '2', dispositivo: 'App Mobile', limiteDisponivel: 'R$ 8.000,00', valorUtilizado: 'R$ 0,00', estabelecimento: 'N/A', numAutorizacao: 'N/A' },
        { nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', cartao: '****7890', produto: 'Platinum', dataCriacao: '20/01/2024', dataExpiracao: '20/02/2024', motivo: 'Compra Online', qtdGerados: '4', dispositivo: 'Web Browser', limiteDisponivel: 'R$ 20.000,00', valorUtilizado: 'R$ 2.300,00', estabelecimento: 'Amazon', numAutorizacao: 'AUTH901234' }
      ];
    }

    if (nomeRelatorio.includes('contestações')) {
      return [
        { nome: 'João Silva Santos', cpf: '123.456.789-01', cartao: '****1234', dataTransacao: '05/01/2024', valor: 'R$ 450,00', estabelecimento: 'Loja Virtual XYZ - São Paulo/SP', numProtocolo: 'CONT2024001', dataAbertura: '10/01/2024', motivo: 'Produto não recebido', statusAtual: 'Em análise', responsavel: 'Equipe Fraude', observacoes: 'Aguardando resposta do estabelecimento' },
        { nome: 'Maria Oliveira Costa', cpf: '987.654.321-09', cartao: '****5678', dataTransacao: '08/01/2024', valor: 'R$ 1.200,00', estabelecimento: 'E-commerce ABC - Rio de Janeiro/RJ', numProtocolo: 'CONT2024002', dataAbertura: '12/01/2024', motivo: 'Cobrança duplicada', statusAtual: 'Aprovada', responsavel: 'Equipe Fraude', observacoes: 'Valor estornado em 14/01/2024' },
        { nome: 'Pedro Henrique Lima', cpf: '456.789.123-45', cartao: '****9012', dataTransacao: '15/01/2024', valor: 'R$ 85,00', estabelecimento: 'Uber - São Paulo/SP', numProtocolo: 'CONT2024003', dataAbertura: '16/01/2024', motivo: 'Serviço não prestado', statusAtual: 'Em análise', responsavel: 'Equipe Suporte', observacoes: 'Documentação anexada pelo cliente' },
        { nome: 'Ana Paula Rodrigues', cpf: '321.654.987-12', cartao: '****3456', dataTransacao: '18/01/2024', valor: 'R$ 320,00', estabelecimento: 'Supermercado DEF - Campinas/SP', numProtocolo: 'CONT2024004', dataAbertura: '20/01/2024', motivo: 'Valor incorreto', statusAtual: 'Rejeitada', responsavel: 'Equipe Fraude', observacoes: 'Comprovante do estabelecimento confirma valor' },
        { nome: 'Carlos Eduardo Souza', cpf: '789.123.456-78', cartao: '****7890', dataTransacao: '22/01/2024', valor: 'R$ 2.500,00', estabelecimento: 'Loja Internacional - Miami/USA', numProtocolo: 'CONT2024005', dataAbertura: '25/01/2024', motivo: 'Transação não reconhecida', statusAtual: 'Em análise', responsavel: 'Equipe Fraude', observacoes: 'Possível fraude - Cartão bloqueado preventivamente' }
      ];
    }

    // Dados genéricos para outros relatórios
    return [
      { campo1: 'Dado 1', campo2: 'Dado 2', campo3: 'Dado 3', campo4: 'Dado 4', campo5: 'Dado 5' },
      { campo1: 'Dado A', campo2: 'Dado B', campo3: 'Dado C', campo4: 'Dado D', campo5: 'Dado E' },
      { campo1: 'Info 1', campo2: 'Info 2', campo3: 'Info 3', campo4: 'Info 4', campo5: 'Info 5' }
    ];
  };

  const dados = getDadosRelatorio();
  const colunas = dados.length > 0 ? Object.keys(dados[0]) : [];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header do Modal */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-[#428177]/5 to-transparent">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">{nomeRelatorio}</h2>
              <p className="text-sm text-gray-600">Visualize e exporte os dados do relatório</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <CloseCircle className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Filtros e Ações */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Período */}
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Período</label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#428177] focus:border-transparent"
                  defaultValue="2024-01-01"
                />
              </div>
            </div>

            <div>
              <label className="text-xs text-gray-600 mb-1 block">Até</label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#428177] focus:border-transparent"
                  defaultValue="2024-01-31"
                />
              </div>
            </div>

            {/* Formato */}
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Formato de Exportação</label>
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#428177] focus:border-transparent"
              >
                <option value="XLS">Excel (.xls)</option>
                <option value="CSV">CSV (.csv)</option>
                <option value="PDF">PDF (.pdf)</option>
                <option value="TXT">Texto (.txt)</option>
              </select>
            </div>

            {/* Busca */}
            <div>
              <label className="text-xs text-gray-600 mb-1 block">Buscar</label>
              <div className="relative">
                <SearchNormal1 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar nos dados..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#428177] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Resumo */}
          <div className="mt-4 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <span className="font-semibold text-gray-900">{dados.length}</span> registros encontrados
            </div>
            <button className="px-4 py-2 bg-[#428177] text-white rounded-lg hover:bg-[#00796B] transition-colors flex items-center gap-2">
              <DocumentDownload className="w-4 h-4" />
              <span className="text-sm font-semibold">Exportar {selectedFormat}</span>
            </button>
          </div>
        </div>

        {/* Tabela de Dados */}
        <div className="flex-1 overflow-auto p-6">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  {colunas.map((coluna, index) => (
                    <th
                      key={index}
                      className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider border-b-2 border-gray-200 whitespace-nowrap"
                    >
                      {coluna}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dados
                  .filter(row => {
                    if (!searchTerm) return true;
                    return Object.values(row).some(value =>
                      String(value).toLowerCase().includes(searchTerm.toLowerCase())
                    );
                  })
                  .map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className="hover:bg-gray-50 transition-colors border-b border-gray-100"
                    >
                      {colunas.map((coluna, colIndex) => (
                        <td
                          key={colIndex}
                          className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap"
                        >
                          {row[coluna as keyof typeof row]}
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer com Informações Adicionais */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xs text-gray-500 mb-1">Gerado em</div>
              <div className="text-sm font-semibold text-gray-900">{new Date().toLocaleString('pt-BR')}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Total de Registros</div>
              <div className="text-sm font-semibold text-[#428177]">{dados.length}</div>
            </div>
            <div>
              <div className="text-xs text-gray-500 mb-1">Formato Selecionado</div>
              <div className="text-sm font-semibold text-gray-900">{selectedFormat}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
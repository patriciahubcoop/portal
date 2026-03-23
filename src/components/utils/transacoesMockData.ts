export type TransacaoData = {
  id: string;
  dataHoraCompra: string;
  dataHoraLiquidacao: string;
  cooperado: string;
  cpf: string;
  conta: string;
  cartao: string;
  tipoCompra: 'CREDITO' | 'DEBITO';
  tipoTransacao: 'RECORRENCIA' | 'PRE_AUTORIZACAO' | 'SAQUE' | 'AUTORIZACAO';
  cooperativa: string;
  pa: string;
  valorTotal: number;
  valorParcela: number;
  numeroParcelas: number;
  codAdquirente: string;
  mcc: string;
  tipoEstabelecimento: string;
  nomeEstabelecimento: string;
  status: 'APROVADO' | 'REPROVADO' | 'CONTESTADO';
  motivoDock?: string;
  modoEntrada: 'CHIP' | 'TARJA' | 'CONTACTLESS' | 'DIGITADO' | 'TOKEN';
  nsu: string;
  codAutorizacao: string;
};

// Gerando 150 transações mockadas
const cooperados = [
  'Ana Beatriz Silva', 'Carlos Eduardo Santos', 'Mariana Costa Lima', 'Pedro Henrique Alves',
  'Juliana Ferreira', 'Ricardo Oliveira', 'Fernanda Souza', 'Lucas Martins', 'Amanda Silva',
  'Gabriel Costa', 'Beatriz Rodrigues', 'Thiago Almeida', 'Camila Pereira', 'Diego Santos',
  'Larissa Oliveira', 'Rafael Lima', 'Natália Costa', 'Henrique Ribeiro', 'Isabela Santos',
  'Vinícius Alves', 'Paulo Ferreira', 'Roberta Souza', 'Gustavo Rocha', 'Patrícia Lima',
  'Rodrigo Silva', 'Carolina Mendes', 'Eduardo Costa', 'Aline Oliveira', 'Bruno Martins',
  'Daniela Pereira'
];

const cooperativas = ['CoopTech', 'CoopAma', 'CoopCred'];
const pas = ['PA 01', 'PA 02', 'PA 03', 'PA 05', 'PA Centro', 'PA Norte', 'PA Sul', 'PA Oeste'];
const estabelecimentos = [
  { tipo: 'Supermercado', nomes: ['Mercado Central', 'Supermercado Bom Preço', 'Atacadão Central', 'Mercado Perto', 'Hipermercado Economize', 'Mini Mercado'], mcc: '5411' },
  { tipo: 'Farmácia', nomes: ['Farmácia Popular', 'Drogaria Central', 'Farmácia Saúde', 'Farmácia Viva', 'Drogaria Popular', 'Farmácia Ultra'], mcc: '5912' },
  { tipo: 'Restaurante', nomes: ['Bistro do Centro', 'Pizzaria Bella', 'Churrascaria Gaúcha', 'Comida Mineira', 'Bistrô Francês', 'Steakhouse Premium'], mcc: '5814' },
  { tipo: 'Posto de Combustível', nomes: ['Auto Posto Estrela', 'Shell Select', 'Petrobras'], mcc: '5541' },
  { tipo: 'Loja de Eletrônicos', nomes: ['Tech Store', 'Eletroshop', 'Mega Eletrônicos', 'TechWorld', 'Smart Tech', 'Digital Store', 'E-Tech', 'Giga Store', 'Eletro Center', 'Info Tech', 'Power Tech', 'Ultra Tech', 'Gadget Store', 'Super Tech', 'Future Tech', 'Home Tech', 'Connect Store', 'Innovation Tech'], mcc: '5732' },
  { tipo: 'Loja de Roupas', nomes: ['Fashion Store', 'Boutique Elegance', 'Urban Fashion', 'Glamour Store', 'Luxo Fashion', 'Trend Store', 'Fashion Plus', 'Style Boutique', 'Mega Fashion', 'Chic Boutique', 'Trend Fashion', 'Elite Fashion', 'Premium Style', 'Urban Wear', 'Fashion Hub', 'Classic Boutique'], mcc: '5651' },
  { tipo: 'Loja de Móveis', nomes: ['Casa & Conforto', 'Estilo & Design', 'Móveis & Cia', 'Casa Nova', 'Premium Home', 'Living Home', 'Arte & Móveis', 'Decorare', 'Sofá & Cia', 'Estofados Prime', 'Ambientes Modernos', 'Design House'], mcc: '5712' },
  { tipo: 'Loja Online', nomes: ['E-commerce Brasil', 'Marketplace Premium', 'Shop Online', 'Virtual Shopping', 'Web Store Brasil', 'Express Shop', 'Click & Buy', 'Mega Shop Online'], mcc: '5999' }
];

const modoEntradas: ('CHIP' | 'TARJA' | 'CONTACTLESS' | 'DIGITADO')[] = ['CHIP', 'TARJA', 'CONTACTLESS', 'DIGITADO'];

function gerarCPF(index: number): string {
  const base = 100000000 + (index * 111111);
  const cpf = base.toString().padStart(11, '0');
  return `${cpf.substring(0, 3)}.${cpf.substring(3, 6)}.${cpf.substring(6, 9)}-${cpf.substring(9, 11)}`;
}

function gerarData(diasAtras: number, hora: number, minuto: number): string {
  const data = new Date(2025, 11, 17 - diasAtras, hora, minuto); // 17/12/2025
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  const h = String(data.getHours()).padStart(2, '0');
  const m = String(data.getMinutes()).padStart(2, '0');
  return `${dia}/${mes}/${ano} ${h}:${m}`;
}

export const transacoesMock: TransacaoData[] = [];

// Gerar 50 transações de DÉBITO (TXN001 a TXN050)
for (let i = 0; i < 50; i++) {
  const cooperado = cooperados[i % cooperados.length];
  const cooperativa = cooperativas[i % cooperativas.length];
  const pa = pas[i % pas.length];
  const estab = estabelecimentos[i % estabelecimentos.length];
  const nomeEstab = estab.nomes[i % estab.nomes.length];
  const diasAtras = Math.floor(i / 10);
  const hora = 9 + (i % 12);
  const minuto = (i * 15) % 60;

  transacoesMock.push({
    id: `TXN${String(i + 1).padStart(3, '0')}`,
    dataHoraCompra: gerarData(diasAtras, hora, minuto),
    dataHoraLiquidacao: gerarData(diasAtras, hora + 1, minuto),
    cooperado,
    cpf: gerarCPF(i),
    conta: `${12345 + i}-${(i % 10)}`,
    cartao: `${['411111', '522222', '633333'][i % 3]} ****** ${String(1111 + i).padStart(4, '0')}`,
    tipoCompra: 'DEBITO',
    tipoTransacao: 'AUTORIZACAO',
    cooperativa,
    pa,
    valorTotal: 30 + (i * 5.5),
    valorParcela: 30 + (i * 5.5),
    numeroParcelas: 1,
    codAdquirente: String(i + 1).padStart(3, '0'),
    mcc: estab.mcc,
    tipoEstabelecimento: estab.tipo,
    nomeEstabelecimento: nomeEstab,
    status: 'APROVADO',
    motivoDock: 'N/A',
    modoEntrada: modoEntradas[i % modoEntradas.length],
    nsu: `000${String(123456789 + i).substring(0, 9)}`,
    codAutorizacao: String(123456 + i)
  });
}

// Gerar 50 transações de CRÉDITO À VISTA - 1x (TXN051 a TXN100)
for (let i = 0; i < 50; i++) {
  const cooperado = cooperados[(i + 10) % cooperados.length];
  const cooperativa = cooperativas[(i + 1) % cooperativas.length];
  const pa = pas[(i + 2) % pas.length];
  const estab = estabelecimentos[(i + 4) % estabelecimentos.length];
  const nomeEstab = estab.nomes[i % estab.nomes.length];
  const diasAtras = Math.floor(i / 10);
  const hora = 10 + (i % 11);
  const minuto = (i * 20) % 60;

  transacoesMock.push({
    id: `TXN${String(i + 51).padStart(3, '0')}`,
    dataHoraCompra: gerarData(diasAtras, hora, minuto),
    dataHoraLiquidacao: gerarData(diasAtras - 1, hora + 8, 0),
    cooperado,
    cpf: gerarCPF(i + 50),
    conta: `${23456 + i}-${(i % 10)}`,
    cartao: `${['411111', '522222', '633333'][i % 3]} ****** ${String(2222 + i).padStart(4, '0')}`,
    tipoCompra: 'CREDITO',
    tipoTransacao: 'AUTORIZACAO',
    cooperativa,
    pa,
    valorTotal: 200 + (i * 15.8),
    valorParcela: 200 + (i * 15.8),
    numeroParcelas: 1,
    codAdquirente: String(i + 51).padStart(3, '0'),
    mcc: estab.mcc,
    tipoEstabelecimento: estab.tipo,
    nomeEstabelecimento: nomeEstab,
    status: 'APROVADO',
    motivoDock: 'N/A',
    modoEntrada: (i % 5 === 0) ? 'DIGITADO' : modoEntradas[i % 3],
    nsu: `000${String(987654321 - i).substring(0, 9)}`,
    codAutorizacao: String(654321 + i)
  });
}

// Gerar 50 transações de CRÉDITO PARCELADO - 2x ou mais (TXN101 a TXN150)
for (let i = 0; i < 50; i++) {
  const cooperado = cooperados[(i + 5) % cooperados.length];
  const cooperativa = cooperativas[(i + 2) % cooperativas.length];
  const pa = pas[(i + 3) % pas.length];
  const estab = estabelecimentos[(i + 4) % estabelecimentos.length];
  const nomeEstab = estab.nomes[i % estab.nomes.length];
  const diasAtras = Math.floor(i / 10);
  const hora = 11 + (i % 10);
  const minuto = (i * 25) % 60;
  
  // Número de parcelas variando de 2 a 12
  const numeroParcelas = 2 + (i % 11);
  const valorTotal = 800 + (i * 45.3);
  const valorParcela = valorTotal / numeroParcelas;

  transacoesMock.push({
    id: `TXN${String(i + 101).padStart(3, '0')}`,
    dataHoraCompra: gerarData(diasAtras, hora, minuto),
    dataHoraLiquidacao: gerarData(diasAtras - 1, hora + 9, 30),
    cooperado,
    cpf: gerarCPF(i + 100),
    conta: `${34567 + i}-${(i % 10)}`,
    cartao: `${['411111', '522222', '633333'][i % 3]} ****** ${String(3333 + i).padStart(4, '0')}`,
    tipoCompra: 'CREDITO',
    tipoTransacao: 'AUTORIZACAO',
    cooperativa,
    pa,
    valorTotal,
    valorParcela,
    numeroParcelas,
    codAdquirente: String(i + 101).padStart(3, '0'),
    mcc: estab.mcc,
    tipoEstabelecimento: estab.tipo,
    nomeEstabelecimento: nomeEstab,
    status: 'APROVADO',
    motivoDock: 'N/A',
    modoEntrada: (i % 6 === 0) ? 'DIGITADO' : modoEntradas[i % 3],
    nsu: `001${String(234567890 + i).substring(0, 9)}`,
    codAutorizacao: String(234567 + i)
  });
}

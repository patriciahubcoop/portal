// ============================================================================
// DADOS MOCK PARA O SISTEMA DE GESTÃO DE COOPERATIVAS
// ============================================================================

// ----------------------------------------------------------------------------
// COOPERATIVAS
// ----------------------------------------------------------------------------
export const cooperativas = [
  {
    id: 1,
    nome: "JiCred",
    cnpj: "12.345.678/0001-90",
    responsavel: "Maria Silva Santos",
    email: "contato@jicred.coop.br",
    telefone: "(11) 3456-7890",
    cidade: "São Paulo",
    estado: "SP",
    dataCadastro: "2020-01-15",
    status: "Ativa",
    totalPAs: 5,
    totalCooperados: 12450,
    totalCartoes: 8930,
    volumeMensal: "R$ 23.450.000,00"
  },
  {
    id: 2,
    nome: "Crediserv",
    cnpj: "98.765.432/0001-10",
    responsavel: "João Pedro Costa",
    email: "contato@crediserv.coop.br",
    telefone: "(21) 2345-6789",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    dataCadastro: "2019-03-20",
    status: "Ativa",
    totalPAs: 8,
    totalCooperados: 18670,
    totalCartoes: 12340,
    volumeMensal: "R$ 31.280.000,00"
  },
  {
    id: 3,
    nome: "Coopsul",
    cnpj: "45.678.901/0001-23",
    responsavel: "Ana Beatriz Lima",
    email: "contato@coopsul.coop.br",
    telefone: "(51) 3234-5678",
    cidade: "Porto Alegre",
    estado: "RS",
    dataCadastro: "2021-06-10",
    status: "Ativa",
    totalPAs: 4,
    totalCooperados: 7890,
    totalCartoes: 5620,
    volumeMensal: "R$ 15.670.000,00"
  }
];

// ----------------------------------------------------------------------------
// POSTOS DE ATENDIMENTO (PAs)
// ----------------------------------------------------------------------------
export const postos = [
  // JiCred PAs
  {
    id: 1,
    codigo: "PA-JC-001",
    nome: "PA Centro",
    cooperativa: "JiCred",
    cooperativaId: 1,
    endereco: "Av. Paulista, 1000 - Centro",
    cidade: "São Paulo",
    estado: "SP",
    responsavel: "Carlos Eduardo Souza",
    email: "pa.centro@jicred.coop.br",
    telefone: "(11) 3456-7801",
    totalCooperados: 3240,
    totalCartoes: 2180,
    volumeMensal: "R$ 6.890.000,00",
    status: "Ativo"
  },
  {
    id: 2,
    codigo: "PA-JC-002",
    nome: "PA Norte",
    cooperativa: "JiCred",
    cooperativaId: 1,
    endereco: "Rua das Flores, 500 - Zona Norte",
    cidade: "São Paulo",
    estado: "SP",
    responsavel: "Fernanda Lima Santos",
    email: "pa.norte@jicred.coop.br",
    telefone: "(11) 3456-7802",
    totalCooperados: 2890,
    totalCartoes: 1950,
    volumeMensal: "R$ 5.120.000,00",
    status: "Ativo"
  },
  {
    id: 3,
    codigo: "PA-JC-003",
    nome: "PA Sul",
    cooperativa: "JiCred",
    cooperativaId: 1,
    endereco: "Av. Santo Amaro, 2000 - Zona Sul",
    cidade: "São Paulo",
    estado: "SP",
    responsavel: "Roberto Silva Costa",
    email: "pa.sul@jicred.coop.br",
    telefone: "(11) 3456-7803",
    totalCooperados: 2670,
    totalCartoes: 1820,
    volumeMensal: "R$ 4.780.000,00",
    status: "Ativo"
  },
  {
    id: 4,
    codigo: "PA-JC-004",
    nome: "PA Leste",
    cooperativa: "JiCred",
    cooperativaId: 1,
    endereco: "Rua do Comércio, 750 - Zona Leste",
    cidade: "São Paulo",
    estado: "SP",
    responsavel: "Patricia Santos Lima",
    email: "pa.leste@jicred.coop.br",
    telefone: "(11) 3456-7804",
    totalCooperados: 2450,
    totalCartoes: 1680,
    volumeMensal: "R$ 4.230.000,00",
    status: "Ativo"
  },
  {
    id: 5,
    codigo: "PA-JC-005",
    nome: "PA Oeste",
    cooperativa: "JiCred",
    cooperativaId: 1,
    endereco: "Av. Brasil, 3500 - Zona Oeste",
    cidade: "São Paulo",
    estado: "SP",
    responsavel: "Marcos Oliveira Souza",
    email: "pa.oeste@jicred.coop.br",
    telefone: "(11) 3456-7805",
    totalCooperados: 1200,
    totalCartoes: 1300,
    volumeMensal: "R$ 2.430.000,00",
    status: "Ativo"
  },
  // Crediserv PAs
  {
    id: 6,
    codigo: "PA-CS-001",
    nome: "PA 01",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    endereco: "Rua da Carioca, 100 - Centro",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    responsavel: "Lucas Fernandes Silva",
    email: "pa01@crediserv.coop.br",
    telefone: "(21) 2345-6701",
    totalCooperados: 2890,
    totalCartoes: 1950,
    volumeMensal: "R$ 5.450.000,00",
    status: "Ativo"
  },
  {
    id: 7,
    codigo: "PA-CS-002",
    nome: "PA 02",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    endereco: "Av. Atlântica, 500 - Copacabana",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    responsavel: "Camila Rodrigues Alves",
    email: "pa02@crediserv.coop.br",
    telefone: "(21) 2345-6702",
    totalCooperados: 2340,
    totalCartoes: 1560,
    volumeMensal: "R$ 4.120.000,00",
    status: "Ativo"
  },
  {
    id: 8,
    codigo: "PA-CS-003",
    nome: "PA 03",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    endereco: "Rua das Laranjeiras, 250",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    responsavel: "Bruno Costa Santos",
    email: "pa03@crediserv.coop.br",
    telefone: "(21) 2345-6703",
    totalCooperados: 2120,
    totalCartoes: 1450,
    volumeMensal: "R$ 3.890.000,00",
    status: "Ativo"
  },
  // Coopsul PAs
  {
    id: 9,
    codigo: "PA-CP-001",
    nome: "PA 03",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    endereco: "Av. Ipiranga, 1000 - Centro",
    cidade: "Porto Alegre",
    estado: "RS",
    responsavel: "Juliana Martins Pereira",
    email: "pa03@coopsul.coop.br",
    telefone: "(51) 3234-5601",
    totalCooperados: 2670,
    totalCartoes: 1890,
    volumeMensal: "R$ 5.230.000,00",
    status: "Ativo"
  },
  {
    id: 10,
    codigo: "PA-CP-002",
    nome: "PA 04",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    endereco: "Rua dos Andradas, 500",
    cidade: "Porto Alegre",
    estado: "RS",
    responsavel: "Ricardo Souza Lima",
    email: "pa04@coopsul.coop.br",
    telefone: "(51) 3234-5602",
    totalCooperados: 1980,
    totalCartoes: 1340,
    volumeMensal: "R$ 3.780.000,00",
    status: "Ativo"
  },
  {
    id: 11,
    codigo: "PA-CP-003",
    nome: "PA 05",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    endereco: "Av. Bento Gonçalves, 2500",
    cidade: "Porto Alegre",
    estado: "RS",
    responsavel: "Amanda Silva Costa",
    email: "pa05@coopsul.coop.br",
    telefone: "(51) 3234-5603",
    totalCooperados: 1890,
    totalCartoes: 1280,
    volumeMensal: "R$ 3.560.000,00",
    status: "Ativo"
  }
];

// ----------------------------------------------------------------------------
// COOPERADOS
// ----------------------------------------------------------------------------
export const cooperados = [
  // JiCred - PA Centro
  {
    id: 1,
    nome: "Ana Beatriz Silva",
    cpf: "123.456.789-00",
    email: "ana.silva@email.com",
    telefone: "(11) 98765-4321",
    dataNascimento: "1985-03-15",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-4",
    tipo: "Titular",
    funcao: "Multiplo",
    funcaoColor: "bg-blue-100 text-blue-700",
    dataCadastro: "2022-01-10",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 2,
    limiteTotal: "R$ 7.500,00",
    volumeMensal: "R$ 3.200,00"
  },
  {
    id: 2,
    nome: "Fernanda Lima Santos",
    cpf: "222.333.444-55",
    email: "fernanda.santos@email.com",
    telefone: "(11) 98765-4322",
    dataNascimento: "1990-07-22",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "12345-6",
    tipo: "Titular",
    funcao: "Multiplo",
    funcaoColor: "bg-blue-100 text-blue-700",
    dataCadastro: "2021-05-15",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 6.000,00",
    volumeMensal: "R$ 2.800,00"
  },
  {
    id: 3,
    nome: "Pedro Henrique Alves",
    cpf: "555.666.777-88",
    email: "pedro.alves@email.com",
    telefone: "(11) 98765-4323",
    dataNascimento: "1988-11-30",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-1",
    tipo: "Titular",
    funcao: "Credito",
    funcaoColor: "bg-green-100 text-green-700",
    dataCadastro: "2020-09-20",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 5.000,00",
    volumeMensal: "R$ 2.100,00"
  },
  {
    id: 4,
    nome: "Juliana Martins",
    cpf: "666.777.888-99",
    email: "juliana.martins@email.com",
    telefone: "(11) 98765-4324",
    dataNascimento: "1995-02-18",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-2",
    tipo: "Adicional",
    funcao: "Debito",
    funcaoColor: "bg-purple-100 text-purple-700",
    dataCadastro: "2023-03-12",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 3.000,00",
    volumeMensal: "R$ 1.500,00"
  },
  // JiCred - PA Norte
  {
    id: 5,
    nome: "Carlos Eduardo Souza",
    cpf: "111.222.333-44",
    email: "carlos.souza@email.com",
    telefone: "(11) 98765-4325",
    dataNascimento: "1982-05-10",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Norte",
    paId: 2,
    conta: "23456-7",
    tipo: "Titular",
    funcao: "Credito",
    funcaoColor: "bg-green-100 text-green-700",
    dataCadastro: "2019-11-08",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 2,
    limiteTotal: "R$ 12.000,00",
    volumeMensal: "R$ 5.400,00"
  },
  {
    id: 6,
    nome: "Maria Oliveira",
    cpf: "444.555.666-77",
    email: "maria.oliveira@email.com",
    telefone: "(11) 98765-4326",
    dataNascimento: "1992-09-25",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Norte",
    paId: 2,
    conta: "56789-0",
    tipo: "Titular",
    funcao: "Multiplo",
    funcaoColor: "bg-blue-100 text-blue-700",
    dataCadastro: "2021-07-19",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 10.000,00",
    volumeMensal: "R$ 4.200,00"
  },
  // JiCred - PA Sul
  {
    id: 7,
    nome: "João Pedro Costa",
    cpf: "333.444.555-66",
    email: "joao.costa@email.com",
    telefone: "(11) 98765-4327",
    dataNascimento: "1987-12-05",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Sul",
    paId: 3,
    conta: "45678-9",
    tipo: "Titular",
    funcao: "Debito",
    funcaoColor: "bg-purple-100 text-purple-700",
    dataCadastro: "2020-04-14",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 15.000,00",
    volumeMensal: "R$ 6.800,00"
  },
  // Crediserv - PA 01
  {
    id: 8,
    nome: "Roberto Silva Costa",
    cpf: "789.012.345-67",
    email: "roberto.costa@email.com",
    telefone: "(21) 98765-4328",
    dataNascimento: "1984-08-20",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    pa: "PA 01",
    paId: 6,
    conta: "12340-1",
    tipo: "Titular",
    funcao: "Multiplo",
    funcaoColor: "bg-blue-100 text-blue-700",
    dataCadastro: "2020-02-28",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 2,
    limiteTotal: "R$ 8.500,00",
    volumeMensal: "R$ 3.900,00"
  },
  {
    id: 9,
    nome: "Patricia Santos Lima",
    cpf: "890.123.456-78",
    email: "patricia.lima@email.com",
    telefone: "(21) 98765-4329",
    dataNascimento: "1991-06-12",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    pa: "PA 01",
    paId: 6,
    conta: "12340-2",
    tipo: "Titular",
    funcao: "Credito",
    funcaoColor: "bg-green-100 text-green-700",
    dataCadastro: "2021-08-05",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 6.000,00",
    volumeMensal: "R$ 2.700,00"
  },
  // Crediserv - PA 02
  {
    id: 10,
    nome: "Marcos Oliveira Souza",
    cpf: "901.234.567-89",
    email: "marcos.souza@email.com",
    telefone: "(21) 98765-4330",
    dataNascimento: "1986-04-18",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    pa: "PA 02",
    paId: 7,
    conta: "12340-3",
    tipo: "Titular",
    funcao: "Multiplo",
    funcaoColor: "bg-blue-100 text-blue-700",
    dataCadastro: "2019-12-10",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 10.000,00",
    volumeMensal: "R$ 4.500,00"
  },
  // Coopsul - PA 03
  {
    id: 11,
    nome: "Lucas Fernandes Silva",
    cpf: "012.345.678-90",
    email: "lucas.silva@email.com",
    telefone: "(51) 98765-4331",
    dataNascimento: "1989-10-08",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    pa: "PA 03",
    paId: 9,
    conta: "34567-8",
    tipo: "Titular",
    funcao: "Multiplo",
    funcaoColor: "bg-blue-100 text-blue-700",
    dataCadastro: "2022-06-22",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 8.000,00",
    volumeMensal: "R$ 3.600,00"
  },
  {
    id: 12,
    nome: "Camila Rodrigues Alves",
    cpf: "123.456.789-01",
    email: "camila.alves@email.com",
    telefone: "(51) 98765-4332",
    dataNascimento: "1993-01-28",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    pa: "PA 03",
    paId: 9,
    conta: "34567-9",
    tipo: "Titular",
    funcao: "Credito",
    funcaoColor: "bg-green-100 text-green-700",
    dataCadastro: "2023-02-15",
    status: "Ativo",
    temCartao: true,
    quantidadeCartoes: 1,
    limiteTotal: "R$ 9.000,00",
    volumeMensal: "R$ 4.100,00"
  }
];

// ----------------------------------------------------------------------------
// CARTÕES
// ----------------------------------------------------------------------------
export const cartoes = [
  // JiCred - PA Centro
  {
    id: "900106",
    numeroCartao: "**** 6001",
    numeroCompleto: "5234 5678 9012 6001",
    cooperado: "Roberto Silva Costa",
    cooperadoId: 1,
    cpf: "123.456.789-00",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-1",
    tipo: "Crédito",
    bandeira: "Mastercard",
    categoria: "Gold",
    limiteTotal: 5000.00,
    limiteDisponivel: 3500.00,
    limiteUtilizado: 1500.00,
    dataEmissao: "2023-01-15",
    dataValidade: "2026-01-31",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-01-20",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: true,
    wallet: "Apple Pay"
  },
  {
    id: "900107",
    numeroCartao: "**** 6002",
    numeroCompleto: "5234 5678 9012 6002",
    cooperado: "Patricia Santos Lima",
    cooperadoId: 2,
    cpf: "222.333.444-55",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-2",
    tipo: "Crédito",
    bandeira: "Visa",
    categoria: "Platinum",
    limiteTotal: 8000.00,
    limiteDisponivel: 6200.00,
    limiteUtilizado: 1800.00,
    dataEmissao: "2023-02-10",
    dataValidade: "2026-02-28",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-02-15",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: true,
    wallet: "Google Pay"
  },
  {
    id: "900108",
    numeroCartao: "**** 6003",
    numeroCompleto: "5234 5678 9012 6003",
    cooperado: "Marcos Oliveira Souza",
    cooperadoId: 3,
    cpf: "555.666.777-88",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-3",
    tipo: "Crédito",
    bandeira: "Mastercard",
    categoria: "Gold",
    limiteTotal: 10000.00,
    limiteDisponivel: 2500.00,
    limiteUtilizado: 7500.00,
    dataEmissao: "2022-11-05",
    dataValidade: "2025-11-30",
    status: "Bloqueado Preventivo",
    statusColor: "bg-red-100 text-red-700",
    statusEntrega: "Entregue",
    dataEntrega: "2022-11-10",
    bloqueado: true,
    motivoBloqueio: "Utilização acima de 75% do limite",
    virtualizado: false,
    wallet: null
  },
  {
    id: "900109",
    numeroCartao: "**** 6004",
    numeroCompleto: "5234 5678 9012 6004",
    cooperado: "Ana Beatriz Silva",
    cooperadoId: 4,
    cpf: "666.777.888-99",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Centro",
    paId: 1,
    conta: "67890-4",
    tipo: "Múltiplo",
    bandeira: "Visa",
    categoria: "Classic",
    limiteTotal: 7500.00,
    limiteDisponivel: 5100.00,
    limiteUtilizado: 2400.00,
    dataEmissao: "2023-03-20",
    dataValidade: "2026-03-31",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-03-25",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: true,
    wallet: "Samsung Pay"
  },
  // JiCred - PA Norte
  {
    id: "900110",
    numeroCartao: "**** 7001",
    numeroCompleto: "5234 5678 9012 7001",
    cooperado: "Lucas Fernandes Silva",
    cooperadoId: 5,
    cpf: "111.222.333-44",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Norte",
    paId: 2,
    conta: "78901-5",
    tipo: "Crédito",
    bandeira: "Mastercard",
    categoria: "Gold",
    limiteTotal: 6000.00,
    limiteDisponivel: 4000.00,
    limiteUtilizado: 2000.00,
    dataEmissao: "2023-04-10",
    dataValidade: "2026-04-30",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-04-15",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: false,
    wallet: null
  },
  {
    id: "900111",
    numeroCartao: "**** 7002",
    numeroCompleto: "5234 5678 9012 7002",
    cooperado: "Camila Rodrigues Alves",
    cooperadoId: 6,
    cpf: "444.555.666-77",
    cooperativa: "JiCred",
    cooperativaId: 1,
    pa: "PA Norte",
    paId: 2,
    conta: "78901-6",
    tipo: "Crédito",
    bandeira: "Visa",
    categoria: "Platinum",
    limiteTotal: 9000.00,
    limiteDisponivel: 7500.00,
    limiteUtilizado: 1500.00,
    dataEmissao: "2023-05-12",
    dataValidade: "2026-05-31",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-05-17",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: true,
    wallet: "Apple Pay"
  },
  // Crediserv - PA 01
  {
    id: "900101",
    numeroCartao: "**** 1001",
    numeroCompleto: "5234 5678 9012 1001",
    cooperado: "Fernanda Lima Santos",
    cooperadoId: 8,
    cpf: "789.012.345-67",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    pa: "PA 01",
    paId: 6,
    conta: "12345-6",
    tipo: "Crédito",
    bandeira: "Mastercard",
    categoria: "Gold",
    limiteTotal: 6000.00,
    limiteDisponivel: 1200.00,
    limiteUtilizado: 4800.00,
    dataEmissao: "2022-08-15",
    dataValidade: "2025-08-31",
    status: "Vencido",
    statusColor: "bg-red-100 text-red-700",
    statusEntrega: "Entregue",
    dataEntrega: "2022-08-20",
    bloqueado: true,
    motivoBloqueio: "Fatura vencida há mais de 30 dias",
    virtualizado: false,
    wallet: null
  },
  {
    id: "900102",
    numeroCartao: "**** 2045",
    numeroCompleto: "5234 5678 9012 2045",
    cooperado: "Carlos Eduardo Souza",
    cooperadoId: 9,
    cpf: "890.123.456-78",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    pa: "PA 01",
    paId: 6,
    conta: "23456-7",
    tipo: "Crédito",
    bandeira: "Visa",
    categoria: "Platinum",
    limiteTotal: 12000.00,
    limiteDisponivel: 3600.00,
    limiteUtilizado: 8400.00,
    dataEmissao: "2023-01-20",
    dataValidade: "2026-01-31",
    status: "Bloqueado Preventivo",
    statusColor: "bg-red-100 text-red-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-01-25",
    bloqueado: true,
    motivoBloqueio: "Transações suspeitas detectadas",
    virtualizado: false,
    wallet: null
  },
  // Crediserv - PA 02
  {
    id: "900104",
    numeroCartao: "**** 4123",
    numeroCompleto: "5234 5678 9012 4123",
    cooperado: "João Pedro Costa",
    cooperadoId: 10,
    cpf: "901.234.567-89",
    cooperativa: "Crediserv",
    cooperativaId: 2,
    pa: "PA 02",
    paId: 7,
    conta: "45678-9",
    tipo: "Crédito",
    bandeira: "Mastercard",
    categoria: "Black",
    limiteTotal: 15000.00,
    limiteDisponivel: 12000.00,
    limiteUtilizado: 3000.00,
    dataEmissao: "2023-06-01",
    dataValidade: "2026-06-30",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-06-06",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: true,
    wallet: "Google Pay"
  },
  // Coopsul - PA 03
  {
    id: "900103",
    numeroCartao: "**** 3089",
    numeroCompleto: "5234 5678 9012 3089",
    cooperado: "Ana Beatriz Silva",
    cooperadoId: 11,
    cpf: "012.345.678-90",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    pa: "PA 03",
    paId: 9,
    conta: "34567-8",
    tipo: "Múltiplo",
    bandeira: "Visa",
    categoria: "Gold",
    limiteTotal: 8000.00,
    limiteDisponivel: 5400.00,
    limiteUtilizado: 2600.00,
    dataEmissao: "2023-07-15",
    dataValidade: "2026-07-31",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-07-20",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: true,
    wallet: "Apple Pay"
  },
  {
    id: "900105",
    numeroCartao: "**** 5234",
    numeroCompleto: "5234 5678 9012 5234",
    cooperado: "Maria Oliveira",
    cooperadoId: 12,
    cpf: "123.456.789-01",
    cooperativa: "Coopsul",
    cooperativaId: 3,
    pa: "PA 03",
    paId: 9,
    conta: "56789-0",
    tipo: "Crédito",
    bandeira: "Mastercard",
    categoria: "Platinum",
    limiteTotal: 10000.00,
    limiteDisponivel: 8200.00,
    limiteUtilizado: 1800.00,
    dataEmissao: "2023-08-10",
    dataValidade: "2026-08-31",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    statusEntrega: "Entregue",
    dataEntrega: "2023-08-15",
    bloqueado: false,
    motivoBloqueio: null,
    virtualizado: false,
    wallet: null
  }
];

// ----------------------------------------------------------------------------
// TRANSAÇÕES
// ----------------------------------------------------------------------------
export const transacoes = [
  // JiCred - PA Centro - Cartão 6001
  {
    id: "TRX-2025-001",
    data: "2025-11-28",
    hora: "14:23",
    cartaoId: "900106",
    numeroCartao: "**** 6001",
    cooperado: "Roberto Silva Costa",
    cooperativa: "JiCred",
    pa: "PA Centro",
    estabelecimento: "Supermercado Pão de Açúcar",
    categoria: "Alimentação",
    valor: 234.50,
    tipo: "Crédito à Vista",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5411",
    autorizacao: "AUTH123456",
    nsu: "000123456789"
  },
  {
    id: "TRX-2025-002",
    data: "2025-11-27",
    hora: "19:45",
    cartaoId: "900106",
    numeroCartao: "**** 6001",
    cooperado: "Roberto Silva Costa",
    cooperativa: "JiCred",
    pa: "PA Centro",
    estabelecimento: "iFood",
    categoria: "Alimentação",
    valor: 67.90,
    tipo: "Crédito à Vista",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5812",
    autorizacao: "AUTH123457",
    nsu: "000123456790"
  },
  {
    id: "TRX-2025-003",
    data: "2025-11-26",
    hora: "10:15",
    cartaoId: "900107",
    numeroCartao: "**** 6002",
    cooperado: "Patricia Santos Lima",
    cooperativa: "JiCred",
    pa: "PA Centro",
    estabelecimento: "Magazine Luiza",
    categoria: "Eletrônicos",
    valor: 1299.00,
    tipo: "Crédito Parcelado 3x",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5732",
    autorizacao: "AUTH123458",
    nsu: "000123456791"
  },
  {
    id: "TRX-2025-004",
    data: "2025-11-25",
    hora: "15:30",
    cartaoId: "900108",
    numeroCartao: "**** 6003",
    cooperado: "Marcos Oliveira Souza",
    cooperativa: "JiCred",
    pa: "PA Centro",
    estabelecimento: "Posto Shell",
    categoria: "Combustível",
    valor: 380.00,
    tipo: "Crédito à Vista",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5541",
    autorizacao: "AUTH123459",
    nsu: "000123456792"
  },
  {
    id: "TRX-2025-005",
    data: "2025-11-24",
    hora: "12:00",
    cartaoId: "900109",
    numeroCartao: "**** 6004",
    cooperado: "Ana Beatriz Silva",
    cooperativa: "JiCred",
    pa: "PA Centro",
    estabelecimento: "Renner",
    categoria: "Vestuário",
    valor: 456.80,
    tipo: "Crédito Parcelado 2x",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5651",
    autorizacao: "AUTH123460",
    nsu: "000123456793"
  },
  // JiCred - PA Norte
  {
    id: "TRX-2025-006",
    data: "2025-11-28",
    hora: "16:20",
    cartaoId: "900110",
    numeroCartao: "**** 7001",
    cooperado: "Lucas Fernandes Silva",
    cooperativa: "JiCred",
    pa: "PA Norte",
    estabelecimento: "Amazon.com.br",
    categoria: "E-commerce",
    valor: 589.90,
    tipo: "Crédito Parcelado 5x",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5999",
    autorizacao: "AUTH123461",
    nsu: "000123456794"
  },
  {
    id: "TRX-2025-007",
    data: "2025-11-27",
    hora: "11:30",
    cartaoId: "900111",
    numeroCartao: "**** 7002",
    cooperado: "Camila Rodrigues Alves",
    cooperativa: "JiCred",
    pa: "PA Norte",
    estabelecimento: "Farmácia São Paulo",
    categoria: "Saúde",
    valor: 123.45,
    tipo: "Crédito à Vista",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5912",
    autorizacao: "AUTH123462",
    nsu: "000123456795"
  },
  // Crediserv - PA 01
  {
    id: "TRX-2025-008",
    data: "2025-11-28",
    hora: "09:15",
    cartaoId: "900101",
    numeroCartao: "**** 1001",
    cooperado: "Fernanda Lima Santos",
    cooperativa: "Crediserv",
    pa: "PA 01",
    estabelecimento: "Uber",
    categoria: "Transporte",
    valor: 45.30,
    tipo: "Crédito à Vista",
    status: "Negada",
    statusColor: "bg-red-100 text-red-700",
    mcc: "4121",
    autorizacao: null,
    nsu: null
  },
  {
    id: "TRX-2025-009",
    data: "2025-11-27",
    hora: "20:45",
    cartaoId: "900102",
    numeroCartao: "**** 2045",
    cooperado: "Carlos Eduardo Souza",
    cooperativa: "Crediserv",
    pa: "PA 01",
    estabelecimento: "Netflix",
    categoria: "Entretenimento",
    valor: 55.90,
    tipo: "Recorrente",
    status: "Bloqueada",
    statusColor: "bg-yellow-100 text-yellow-700",
    mcc: "7832",
    autorizacao: null,
    nsu: null
  },
  // Crediserv - PA 02
  {
    id: "TRX-2025-010",
    data: "2025-11-28",
    hora: "18:00",
    cartaoId: "900104",
    numeroCartao: "**** 4123",
    cooperado: "João Pedro Costa",
    cooperativa: "Crediserv",
    pa: "PA 02",
    estabelecimento: "Outback Steakhouse",
    categoria: "Restaurante",
    valor: 289.00,
    tipo: "Crédito à Vista",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5812",
    autorizacao: "AUTH123463",
    nsu: "000123456796"
  },
  // Coopsul - PA 03
  {
    id: "TRX-2025-011",
    data: "2025-11-28",
    hora: "13:25",
    cartaoId: "900103",
    numeroCartao: "**** 3089",
    cooperado: "Ana Beatriz Silva",
    cooperativa: "Coopsul",
    pa: "PA 03",
    estabelecimento: "Zara",
    categoria: "Vestuário",
    valor: 678.50,
    tipo: "Crédito Parcelado 3x",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "5651",
    autorizacao: "AUTH123464",
    nsu: "000123456797"
  },
  {
    id: "TRX-2025-012",
    data: "2025-11-27",
    hora: "17:10",
    cartaoId: "900105",
    numeroCartao: "**** 5234",
    cooperado: "Maria Oliveira",
    cooperativa: "Coopsul",
    pa: "PA 03",
    estabelecimento: "Cinemark",
    categoria: "Entretenimento",
    valor: 98.00,
    tipo: "Crédito à Vista",
    status: "Aprovada",
    statusColor: "bg-green-100 text-green-700",
    mcc: "7832",
    autorizacao: "AUTH123465",
    nsu: "000123456798"
  }
];

// ----------------------------------------------------------------------------
// FATURAS
// ----------------------------------------------------------------------------
export const faturas = [
  // JiCred - PA Centro
  {
    id: "FAT-2025-11-001",
    mesReferencia: "11/2025",
    cartaoId: "900106",
    numeroCartao: "**** 6001",
    cooperado: "Roberto Silva Costa",
    cooperativa: "JiCred",
    pa: "PA Centro",
    dataVencimento: "2025-12-10",
    dataFechamento: "2025-11-30",
    valorTotal: 1456.30,
    valorMinimo: 145.63,
    valorPago: 0,
    saldo: 1456.30,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 12,
    pagamentoAutomatico: true
  },
  {
    id: "FAT-2025-11-002",
    mesReferencia: "11/2025",
    cartaoId: "900107",
    numeroCartao: "**** 6002",
    cooperado: "Patricia Santos Lima",
    cooperativa: "JiCred",
    pa: "PA Centro",
    dataVencimento: "2025-12-15",
    dataFechamento: "2025-11-30",
    valorTotal: 2890.45,
    valorMinimo: 289.05,
    valorPago: 0,
    saldo: 2890.45,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 18,
    pagamentoAutomatico: false
  },
  {
    id: "FAT-2025-11-003",
    mesReferencia: "11/2025",
    cartaoId: "900108",
    numeroCartao: "**** 6003",
    cooperado: "Marcos Oliveira Souza",
    cooperativa: "JiCred",
    pa: "PA Centro",
    dataVencimento: "2025-12-05",
    dataFechamento: "2025-11-30",
    valorTotal: 3245.80,
    valorMinimo: 324.58,
    valorPago: 0,
    saldo: 3245.80,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 23,
    pagamentoAutomatico: true
  },
  {
    id: "FAT-2025-10-003",
    mesReferencia: "10/2025",
    cartaoId: "900108",
    numeroCartao: "**** 6003",
    cooperado: "Marcos Oliveira Souza",
    cooperativa: "JiCred",
    pa: "PA Centro",
    dataVencimento: "2025-11-05",
    dataFechamento: "2025-10-30",
    valorTotal: 2890.50,
    valorMinimo: 289.05,
    valorPago: 0,
    saldo: 2890.50,
    status: "Vencida",
    statusColor: "bg-red-100 text-red-700",
    diasAtraso: 23,
    juros: 86.72,
    multa: 57.81,
    totalTransacoes: 19,
    pagamentoAutomatico: false
  },
  {
    id: "FAT-2025-11-004",
    mesReferencia: "11/2025",
    cartaoId: "900109",
    numeroCartao: "**** 6004",
    cooperado: "Ana Beatriz Silva",
    cooperativa: "JiCred",
    pa: "PA Centro",
    dataVencimento: "2025-12-20",
    dataFechamento: "2025-11-30",
    valorTotal: 1678.90,
    valorMinimo: 167.89,
    valorPago: 1678.90,
    saldo: 0,
    status: "Paga",
    statusColor: "bg-green-100 text-green-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 15,
    pagamentoAutomatico: true
  },
  // JiCred - PA Norte
  {
    id: "FAT-2025-11-005",
    mesReferencia: "11/2025",
    cartaoId: "900110",
    numeroCartao: "**** 7001",
    cooperado: "Lucas Fernandes Silva",
    cooperativa: "JiCred",
    pa: "PA Norte",
    dataVencimento: "2025-12-12",
    dataFechamento: "2025-11-30",
    valorTotal: 1945.60,
    valorMinimo: 194.56,
    valorPago: 0,
    saldo: 1945.60,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 14,
    pagamentoAutomatico: false
  },
  {
    id: "FAT-2025-11-006",
    mesReferencia: "11/2025",
    cartaoId: "900111",
    numeroCartao: "**** 7002",
    cooperado: "Camila Rodrigues Alves",
    cooperativa: "JiCred",
    pa: "PA Norte",
    dataVencimento: "2025-12-18",
    dataFechamento: "2025-11-30",
    valorTotal: 3456.20,
    valorMinimo: 345.62,
    valorPago: 0,
    saldo: 3456.20,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 21,
    pagamentoAutomatico: true
  },
  // Crediserv - PA 01
  {
    id: "FAT-2025-11-007",
    mesReferencia: "11/2025",
    cartaoId: "900101",
    numeroCartao: "**** 1001",
    cooperado: "Fernanda Lima Santos",
    cooperativa: "Crediserv",
    pa: "PA 01",
    dataVencimento: "2025-11-10",
    dataFechamento: "2025-10-30",
    valorTotal: 4567.80,
    valorMinimo: 456.78,
    valorPago: 0,
    saldo: 4567.80,
    status: "Vencida",
    statusColor: "bg-red-100 text-red-700",
    diasAtraso: 18,
    juros: 137.03,
    multa: 91.36,
    totalTransacoes: 28,
    pagamentoAutomatico: false
  },
  {
    id: "FAT-2025-11-008",
    mesReferencia: "11/2025",
    cartaoId: "900102",
    numeroCartao: "**** 2045",
    cooperado: "Carlos Eduardo Souza",
    cooperativa: "Crediserv",
    pa: "PA 01",
    dataVencimento: "2025-12-08",
    dataFechamento: "2025-11-30",
    valorTotal: 5678.90,
    valorMinimo: 567.89,
    valorPago: 0,
    saldo: 5678.90,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 32,
    pagamentoAutomatico: true
  },
  // Crediserv - PA 02
  {
    id: "FAT-2025-11-009",
    mesReferencia: "11/2025",
    cartaoId: "900104",
    numeroCartao: "**** 4123",
    cooperado: "João Pedro Costa",
    cooperativa: "Crediserv",
    pa: "PA 02",
    dataVencimento: "2025-12-22",
    dataFechamento: "2025-11-30",
    valorTotal: 2345.70,
    valorMinimo: 234.57,
    valorPago: 2345.70,
    saldo: 0,
    status: "Paga",
    statusColor: "bg-green-100 text-green-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 17,
    pagamentoAutomatico: true
  },
  // Coopsul - PA 03
  {
    id: "FAT-2025-11-010",
    mesReferencia: "11/2025",
    cartaoId: "900103",
    numeroCartao: "**** 3089",
    cooperado: "Ana Beatriz Silva",
    cooperativa: "Coopsul",
    pa: "PA 03",
    dataVencimento: "2025-12-25",
    dataFechamento: "2025-11-30",
    valorTotal: 3789.40,
    valorMinimo: 378.94,
    valorPago: 0,
    saldo: 3789.40,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 24,
    pagamentoAutomatico: false
  },
  {
    id: "FAT-2025-11-011",
    mesReferencia: "11/2025",
    cartaoId: "900105",
    numeroCartao: "**** 5234",
    cooperado: "Maria Oliveira",
    cooperativa: "Coopsul",
    pa: "PA 03",
    dataVencimento: "2025-12-28",
    dataFechamento: "2025-11-30",
    valorTotal: 1234.50,
    valorMinimo: 123.45,
    valorPago: 0,
    saldo: 1234.50,
    status: "Em Aberto",
    statusColor: "bg-blue-100 text-blue-700",
    diasAtraso: 0,
    juros: 0,
    multa: 0,
    totalTransacoes: 9,
    pagamentoAutomatico: true
  }
];

// ----------------------------------------------------------------------------
// USUÁRIOS DO SISTEMA
// ----------------------------------------------------------------------------
export const usuarios = [
  {
    id: 1,
    nome: "Admin Sistema",
    email: "admin@sistema.com.br",
    perfil: "Admin/Central",
    perfilColor: "bg-purple-100 text-purple-700",
    cooperativa: "Todas",
    pa: "Todos",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2020-01-01",
    ultimoAcesso: "2025-11-28 09:30"
  },
  {
    id: 2,
    nome: "Master Configurador",
    email: "master@sistema.com.br",
    perfil: "Master",
    perfilColor: "bg-red-100 text-red-700",
    cooperativa: "N/A",
    pa: "N/A",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2020-01-01",
    ultimoAcesso: "2025-11-27 16:45"
  },
  {
    id: 3,
    nome: "Gestor JiCred",
    email: "gestor@jicred.coop.br",
    perfil: "Cooperativa",
    perfilColor: "bg-blue-100 text-blue-700",
    cooperativa: "JiCred",
    pa: "Todos",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2020-01-15",
    ultimoAcesso: "2025-11-28 10:15"
  },
  {
    id: 4,
    nome: "Responsável PA Centro",
    email: "pa.centro@jicred.coop.br",
    perfil: "PA",
    perfilColor: "bg-green-100 text-green-700",
    cooperativa: "JiCred",
    pa: "PA Centro",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2020-01-15",
    ultimoAcesso: "2025-11-28 14:20"
  },
  {
    id: 5,
    nome: "Responsável PA Norte",
    email: "pa.norte@jicred.coop.br",
    perfil: "PA",
    perfilColor: "bg-green-100 text-green-700",
    cooperativa: "JiCred",
    pa: "PA Norte",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2020-02-10",
    ultimoAcesso: "2025-11-28 11:30"
  },
  {
    id: 6,
    nome: "Gestor Crediserv",
    email: "gestor@crediserv.coop.br",
    perfil: "Cooperativa",
    perfilColor: "bg-blue-100 text-blue-700",
    cooperativa: "Crediserv",
    pa: "Todos",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2019-03-20",
    ultimoAcesso: "2025-11-27 15:45"
  },
  {
    id: 7,
    nome: "Gestor Coopsul",
    email: "gestor@coopsul.coop.br",
    perfil: "Cooperativa",
    perfilColor: "bg-blue-100 text-blue-700",
    cooperativa: "Coopsul",
    pa: "Todos",
    status: "Ativo",
    statusColor: "bg-green-100 text-green-700",
    dataCriacao: "2021-06-10",
    ultimoAcesso: "2025-11-28 08:00"
  }
];

// ----------------------------------------------------------------------------
// FUNÇÕES AUXILIARES PARA FILTROS
// ----------------------------------------------------------------------------

/**
 * Filtra cooperados por cooperativa e/ou PA
 */
export function filtrarCooperados(cooperativa?: string, pa?: string) {
  let resultado = [...cooperados];
  
  if (cooperativa && cooperativa !== "todas") {
    resultado = resultado.filter(c => c.cooperativa === cooperativa);
  }
  
  if (pa && pa !== "todos") {
    resultado = resultado.filter(c => c.pa === pa);
  }
  
  return resultado;
}

/**
 * Filtra cartões por cooperativa e/ou PA
 */
export function filtrarCartoes(cooperativa?: string, pa?: string, status?: string) {
  let resultado = [...cartoes];
  
  if (cooperativa && cooperativa !== "todas") {
    resultado = resultado.filter(c => c.cooperativa === cooperativa);
  }
  
  if (pa && pa !== "todos") {
    resultado = resultado.filter(c => c.pa === pa);
  }
  
  if (status && status !== "todos") {
    resultado = resultado.filter(c => c.status === status);
  }
  
  return resultado;
}

/**
 * Filtra transações por cooperativa e/ou PA
 */
export function filtrarTransacoes(cooperativa?: string, pa?: string) {
  let resultado = [...transacoes];
  
  if (cooperativa && cooperativa !== "todas") {
    resultado = resultado.filter(t => t.cooperativa === cooperativa);
  }
  
  if (pa && pa !== "todos") {
    resultado = resultado.filter(t => t.pa === pa);
  }
  
  return resultado;
}

/**
 * Filtra faturas por cooperativa e/ou PA
 */
export function filtrarFaturas(cooperativa?: string, pa?: string, status?: string) {
  let resultado = [...faturas];
  
  if (cooperativa && cooperativa !== "todas") {
    resultado = resultado.filter(f => f.cooperativa === cooperativa);
  }
  
  if (pa && pa !== "todos") {
    resultado = resultado.filter(f => f.pa === pa);
  }
  
  if (status && status !== "todos") {
    resultado = resultado.filter(f => f.status === status);
  }
  
  return resultado;
}

/**
 * Retorna PAs de uma cooperativa específica
 */
export function getPAsPorCooperativa(cooperativaNome: string) {
  return postos.filter(p => p.cooperativa === cooperativaNome);
}

/**
 * Retorna estatísticas gerais do sistema
 */
export function getEstatisticasGerais() {
  return {
    totalCooperativas: cooperativas.length,
    totalPAs: postos.length,
    totalCooperados: cooperados.length,
    totalCartoes: cartoes.length,
    totalTransacoes: transacoes.length,
    cartoesAtivos: cartoes.filter(c => c.status === "Ativo").length,
    cartoesBloqueados: cartoes.filter(c => c.bloqueado).length,
    faturasEmAberto: faturas.filter(f => f.status === "Em Aberto").length,
    faturasVencidas: faturas.filter(f => f.status === "Vencida").length,
  };
}

// ----------------------------------------------------------------------------
// NOVOS DADOS MOCK PARA DASHBOARDS
// ----------------------------------------------------------------------------

export const dadosKPI = {
  ativos: 12450,
  faturamento: 23450000,
  transacoes: 45600,
  ticketMedio: 514.25,
  totalContasComCartao: 15600,
  totalCartoesEmitidos: 18400,
  totalCartoesAtivos: 12450,
  taxaAtivacao: 67.6,
  totalFaturado: "R$ 23.450.000,00",
  utilizacaoLimite: 42.5,
  faturasAbertas: 8450,
  contasInativas: 1200,
  contasBloqueadas: 450,
  contasPropensas: 890,
  transacoesMes: 45600
};

export const dadosMensais = [
  { name: 'Jan', ativos: 10000, faturamento: 18000000, valor: 18000000, transacoes: 38000, mes: 'Jan' },
  { name: 'Fev', ativos: 10500, faturamento: 19000000, valor: 19000000, transacoes: 39500, mes: 'Fev' },
  { name: 'Mar', ativos: 11000, faturamento: 20000000, valor: 20000000, transacoes: 41000, mes: 'Mar' },
  { name: 'Abr', ativos: 11500, faturamento: 21000000, valor: 21000000, transacoes: 42500, mes: 'Abr' },
  { name: 'Mai', ativos: 12000, faturamento: 22000000, valor: 22000000, transacoes: 44000, mes: 'Mai' },
  { name: 'Jun', ativos: 12450, faturamento: 23450000, valor: 23450000, transacoes: 45600, mes: 'Jun' }
];

export const distribuicaoStatus = [
  { name: 'Ativos', value: 8930, color: '#428177' },
  { name: 'Bloqueados', value: 450, color: '#FFA726' },
  { name: 'Cancelados', value: 120, color: '#EF5350' }
];

export const distribuicaoUtilizacao = [
  { name: 'Uso Frequente', value: 6500 },
  { name: 'Uso Ocasional', value: 2430 },
  { name: 'Sem Uso', value: 1000 }
];

export const distribuicaoPorTipo = [
  { name: 'Pessoa Física', value: 9800, tipo: 'PF', quantidade: 9800, percentual: 78.7, ticket: 450.00 },
  { name: 'Pessoa Jurídica', value: 2650, tipo: 'PJ', quantidade: 2650, percentual: 21.3, ticket: 750.00 }
];

export const distribuicaoPorAgencia = [
  { name: 'PA Centro', value: 4500, faturamento: 8500000, agencia: 'PA Centro' },
  { name: 'PA Norte', value: 3200, faturamento: 6200000, agencia: 'PA Norte' },
  { name: 'PA Sul', value: 2800, faturamento: 5400000, agencia: 'PA Sul' },
  { name: 'PA Leste', value: 1200, faturamento: 2100000, agencia: 'PA Leste' },
  { name: 'PA Oeste', value: 750, faturamento: 1250000, agencia: 'PA Oeste' }
];

export const evolucaoChargebacks = [
  { name: 'Jan', value: 12 },
  { name: 'Fev', value: 15 },
  { name: 'Mar', value: 8 },
  { name: 'Abr', value: 20 },
  { name: 'Mai', value: 14 },
  { name: 'Jun', value: 10 }
];

export const chargebacksPorMotivo = [
  { name: 'Fraude', value: 45 },
  { name: 'Desacordo Comercial', value: 30 },
  { name: 'Erro de Processamento', value: 15 },
  { name: 'Outros', value: 10 }
];

export function gerarCooperadosAtivos(count: number = 100) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    nome: `Cooperado ${i + 1}`,
    cpf: `${Math.floor(Math.random() * 900 + 100)}.${Math.floor(Math.random() * 900 + 100)}.${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 90 + 10)}`,
    agencia: ['PA Centro', 'PA Norte', 'PA Sul', 'PA Leste', 'PA Oeste'][Math.floor(Math.random() * 5)],
    gerente: `Gerente ${Math.floor(Math.random() * 10 + 1)}`,
    limite: Math.floor(Math.random() * 10000 + 1000),
    utilizado: Math.floor(Math.random() * 5000),
    status: 'Ativo'
  }));
}

export function gerarChargebacks(count: number = 100) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    data: `2025-11-${Math.floor(Math.random() * 30 + 1)}`,
    cooperado: `Cooperado ${Math.floor(Math.random() * 100 + 1)}`,
    valor: Math.floor(Math.random() * 1000 + 10),
    motivo: ['Fraude', 'Desacordo Comercial', 'Erro de Processamento'][Math.floor(Math.random() * 3)],
    status: ['Em Análise', 'Aprovado', 'Negado'][Math.floor(Math.random() * 3)]
  }));
}

export function gerarFaturasAbertas(count: number = 100) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    cooperado: `Cooperado ${i + 1}`,
    vencimento: `2025-12-${Math.floor(Math.random() * 28 + 1)}`,
    valor: Math.floor(Math.random() * 5000 + 100),
    status: 'Aberta'
  }));
}

export function gerarTransacoes(count: number = 100) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    data: `2025-11-${Math.floor(Math.random() * 30 + 1)}T${Math.floor(Math.random() * 24)}:${Math.floor(Math.random() * 60)}:00`,
    cooperado: `Cooperado ${Math.floor(Math.random() * 100 + 1)}`,
    valor: Math.floor(Math.random() * 1000 + 10),
    estabelecimento: `Estabelecimento ${Math.floor(Math.random() * 50 + 1)}`,
    categoria: ['Alimentação', 'Saúde', 'Lazer', 'Transporte', 'Outros'][Math.floor(Math.random() * 5)],
    status: 'Aprovada'
  }));
}

export function gerarFaturas(count: number = 100) {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    cooperado: `Cooperado ${i + 1}`,
    vencimento: `2025-12-${Math.floor(Math.random() * 28 + 1)}`,
    valor: Math.floor(Math.random() * 5000 + 100),
    status: ['Paga', 'Aberta', 'Vencida'][Math.floor(Math.random() * 3)]
  }));
}

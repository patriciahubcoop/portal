// Mapeamento centralizado de cooperados
// Cada cooperado tem um CPF único e pertence a apenas UMA cooperativa

export type Cooperado = {
  nome: string;
  cpf: string;
  cooperativa: string;
  pa: string;
  conta: string;
};

export const COOPERADOS: Record<string, Cooperado> = {
  // CoopTech
  "FERNANDA_LIMA_SANTOS": {
    nome: "Fernanda Lima Santos",
    cpf: "12345678901",
    cooperativa: "CoopTech",
    pa: "PA 06",
    conta: "12345-6"
  },
  "CARLOS_EDUARDO_SOUZA": {
    nome: "Carlos Eduardo Souza",
    cpf: "23456789012",
    cooperativa: "CoopTech",
    pa: "PA 07",
    conta: "23456-7"
  },
  "JOAO_PEDRO_COSTA": {
    nome: "João Pedro Costa",
    cpf: "45678901234",
    cooperativa: "CoopTech",
    pa: "PA 08",
    conta: "45678-9"
  },
  "LUCAS_FERNANDES": {
    nome: "Lucas Fernandes",
    cpf: "98765432109",
    cooperativa: "CoopTech",
    pa: "PA 07",
    conta: "98765-4"
  },
  "BEATRIZ_SANTOS": {
    nome: "Beatriz Santos",
    cpf: "11223344556",
    cooperativa: "CoopTech",
    pa: "PA 08",
    conta: "11223-4"
  },
  "FELIPE_CARDOSO": {
    nome: "Felipe Cardoso",
    cpf: "22334455667",
    cooperativa: "CoopTech",
    pa: "PA 06",
    conta: "22334-5"
  },
  "ALINE_FERREIRA": {
    nome: "Aline Ferreira",
    cpf: "33445566778",
    cooperativa: "CoopTech",
    pa: "PA 07",
    conta: "33445-6"
  },
  "TATIANA_FERREIRA": {
    nome: "Tatiana Ferreira",
    cpf: "44556677889",
    cooperativa: "CoopTech",
    pa: "PA 08",
    conta: "44556-7"
  },
  
  // Coopsul
  "ANA_BEATRIZ_SILVA": {
    nome: "Ana Beatriz Silva",
    cpf: "34567890123",
    cooperativa: "Coopsul",
    pa: "PA 11",
    conta: "34567-8"
  },
  "MARIA_OLIVEIRA": {
    nome: "Maria Oliveira",
    cpf: "56789012345",
    cooperativa: "Coopsul",
    pa: "PA 12",
    conta: "56789-0"
  },
  "JULIANA_ROCHA": {
    nome: "Juliana Rocha",
    cpf: "66778899001",
    cooperativa: "Coopsul",
    pa: "PA 11",
    conta: "66778-9"
  },
  "GABRIEL_COSTA_LIMA": {
    nome: "Gabriel Costa Lima",
    cpf: "77889900112",
    cooperativa: "Coopsul",
    pa: "PA 12",
    conta: "77889-0"
  },
  "RENATA_ALMEIDA": {
    nome: "Renata Almeida",
    cpf: "88990011223",
    cooperativa: "Coopsul",
    pa: "PA 11",
    conta: "88990-1"
  },
  "PRISCILA_COSTA": {
    nome: "Priscila Costa",
    cpf: "99001122334",
    cooperativa: "Coopsul",
    pa: "PA 12",
    conta: "99001-2"
  },

  // CoopCred
  "ROBERTO_SILVA_COSTA": {
    nome: "Roberto Silva Costa",
    cpf: "78901234567",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "67890-1"
  },
  "PATRICIA_SANTOS_LIMA": {
    nome: "Patricia Santos Lima",
    cpf: "89012345678",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "67890-2"
  },
  "MARCOS_OLIVEIRA_SOUZA": {
    nome: "Marcos Oliveira Souza",
    cpf: "90123456789",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "67890-3"
  },
  "ANDERSON_PEREIRA": {
    nome: "Anderson Pereira",
    cpf: "01234567890",
    cooperativa: "CoopCred",
    pa: "PA Norte",
    conta: "78901-5"
  },
  "CAMILA_RODRIGUES": {
    nome: "Camila Rodrigues",
    cpf: "11111222233",
    cooperativa: "CoopCred",
    pa: "PA Norte",
    conta: "78901-6"
  },
  "RICARDO_MENDES_ALVES": {
    nome: "Ricardo Mendes Alves",
    cpf: "22222333344",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "89012-1"
  },
  "LARISSA_MARTINS": {
    nome: "Larissa Martins",
    cpf: "33333444455",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "89012-2"
  },
  "THIAGO_BARBOSA": {
    nome: "Thiago Barbosa",
    cpf: "44444555566",
    cooperativa: "CoopCred",
    pa: "PA Norte",
    conta: "89012-3"
  },
  "VANESSA_LIMA": {
    nome: "Vanessa Lima",
    cpf: "55555666677",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "89012-4"
  },
  "GUSTAVO_RIBEIRO": {
    nome: "Gustavo Ribeiro",
    cpf: "66666777788",
    cooperativa: "CoopCred",
    pa: "PA Centro",
    conta: "89012-5"
  },

  // CredAgro
  "DIEGO_SOUZA_NUNES": {
    nome: "Diego Souza Nunes",
    cpf: "12312312312",
    cooperativa: "CredAgro",
    pa: "PA 04",
    conta: "12312-3"
  },
  "BRUNO_NASCIMENTO": {
    nome: "Bruno Nascimento",
    cpf: "32132132132",
    cooperativa: "CredAgro",
    pa: "PA 04",
    conta: "32132-1"
  },
  "RAFAEL_SANTOS": {
    nome: "Rafael Santos",
    cpf: "45645645645",
    cooperativa: "CredAgro",
    pa: "PA 04",
    conta: "45645-6"
  },

  // Adicionais - Ricardo Mendes deve ser único
  "RICARDO_MENDES": {
    nome: "Ricardo Mendes",
    cpf: "67890123456",
    cooperativa: "CoopTech",
    pa: "PA 06",
    conta: "67890-1"
  }
};

// Função helper para buscar cooperado por nome
export function getCooperadoByNome(nome: string): Cooperado | undefined {
  return Object.values(COOPERADOS).find(c => c.nome === nome);
}

// Função helper para buscar cooperado por CPF
export function getCooperadoByCPF(cpf: string): Cooperado | undefined {
  const cpfLimpo = cpf.replace(/\D/g, '');
  return Object.values(COOPERADOS).find(c => c.cpf === cpfLimpo);
}

// Função helper para formatar CPF
export function formatCPF(cpf: string): string {
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

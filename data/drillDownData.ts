type DrillDownData = {
  subtitle: string;
  charts: Array<{
    title: string;
    type: 'line' | 'bar' | 'pie';
    data: Array<{ name: string; value: number }>;
  }>;
  tableColumns: string[];
  tableData: string[][];
};

const cooperados = [
  'João da Silva', 'Maria Santos', 'Pedro Oliveira', 'Ana Costa', 'Carlos Souza',
  'Juliana Lima', 'Roberto Alves', 'Fernanda Rocha', 'Lucas Martins', 'Patricia Mendes',
  'Ricardo Pereira', 'Camila Rodrigues', 'Bruno Fernandes', 'Amanda Barbosa', 'Felipe Gomes',
  'Beatriz Cardoso', 'Gustavo Ribeiro', 'Larissa Araújo', 'Thiago Carvalho', 'Natalia Dias',
  'Marcelo Castro', 'Vanessa Freitas', 'Daniel Monteiro', 'Gabriela Nunes', 'Rodrigo Correia',
  'Tatiane Pinto', 'Rafael Borges', 'Caroline Moura', 'Leonardo Cunha', 'Mariana Ramos'
];

const gerentes = [
  'André Lopes', 'Claudia Teixeira', 'Eduardo Silva', 'Fabiana Costa', 'Henrique Santos',
  'Isabela Oliveira', 'Jorge Pereira', 'Letícia Almeida', 'Mauricio Lima', 'Paula Rodrigues'
];

const agencias = ['001', '002', '003', '004', '005', '006', '007', '008'];
const tiposCartao = ['Essencial', 'Gold', 'Platinum', 'Black'];
const bandeiras = ['Visa', 'Mastercard', 'Elo'];
const status = ['Ativo', 'Pendente', 'Em Análise', 'Concluído', 'Vencido', 'Pago', 'Bloqueado'];

function gerarCPF(): string {
  const n = Math.floor(Math.random() * 1000000000);
  return `***.${String(n).padStart(3, '0')}.${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}-**`;
}

function gerarValor(min: number, max: number): string {
  return `R$ ${(Math.random() * (max - min) + min).toFixed(2).replace('.', ',')}`;
}

function gerarData(): string {
  const dia = Math.floor(Math.random() * 28) + 1;
  const mes = Math.floor(Math.random() * 12) + 1;
  return `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/2025`;
}

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function getDrillDownData(type: string): DrillDownData {
  // Dados padrão para volume transacionado no dia
  if (type === 'volume-dia') {
    return {
      subtitle: 'Análise detalhada do volume transacionado no dia com breakdown por horário e tipo de transação',
      charts: [
        {
          title: 'Volume por Hora',
          type: 'line',
          data: [
            { name: '00h', value: 45000 },
            { name: '04h', value: 32000 },
            { name: '08h', value: 180000 },
            { name: '12h', value: 420000 },
            { name: '16h', value: 380000 },
            { name: '20h', value: 290000 },
            { name: '23h', value: 150000 }
          ]
        },
        {
          title: 'Distribuição por Tipo',
          type: 'pie',
          data: [
            { name: 'Débito', value: 40 },
            { name: 'Crédito à vista', value: 35 },
            { name: 'Parcelado', value: 15 },
            { name: 'Outros', value: 10 }
          ]
        }
      ],
      tableColumns: ['Hora', 'Cooperado', 'CPF', 'Agência', 'Tipo', 'Valor', 'Estabelecimento', 'Status'],
      tableData: Array.from({ length: 30 }, (_, i) => [
        `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        getRandom(['Débito', 'Crédito', 'Parcelado']),
        gerarValor(50, 5000),
        getRandom(['Supermercado Extra', 'Posto Shell', 'Magazine Luiza', 'Amazon', 'Restaurante', 'Farmácia']),
        'Aprovada'
      ])
    };
  }

  // Volume transacionado no mês
  if (type === 'volume-mes') {
    return {
      subtitle: 'Análise completa do volume transacionado no mês com evolução diária e comparativo',
      charts: [
        {
          title: 'Evolução Diária',
          type: 'bar',
          data: Array.from({ length: 30 }, (_, i) => ({
            name: `Dia ${i + 1}`,
            value: Math.floor(2000000 + Math.random() * 1000000)
          }))
        },
        {
          title: 'Por Categoria de Estabelecimento',
          type: 'pie',
          data: [
            { name: 'Supermercados', value: 28 },
            { name: 'Combustível', value: 18 },
            { name: 'E-commerce', value: 22 },
            { name: 'Restaurantes', value: 15 },
            { name: 'Outros', value: 17 }
          ]
        }
      ],
      tableColumns: ['Data', 'Cooperado', 'CPF', 'Agência', 'Gerente', 'Tipo Cartão', 'Volume', 'Transações'],
      tableData: Array.from({ length: 35 }, () => [
        gerarData(),
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        getRandom(gerentes),
        getRandom(tiposCartao),
        gerarValor(5000, 50000),
        String(Math.floor(Math.random() * 50) + 5)
      ])
    };
  }

  // Faturas Abertas
  if (type === 'faturas-abertas') {
    return {
      subtitle: 'Faturas de cartão de crédito pendentes de pagamento com vencimento futuro',
      charts: [
        {
          title: 'Faturas por Faixa de Valor',
          type: 'bar',
          data: [
            { name: 'Até R$500', value: 1247 },
            { name: 'R$500-1K', value: 982 },
            { name: 'R$1K-3K', value: 847 },
            { name: 'R$3K-5K', value: 524 },
            { name: 'Acima R$5K', value: 321 }
          ]
        },
        {
          title: 'Por Dias até Vencimento',
          type: 'pie',
          data: [
            { name: '0-7 dias', value: 32 },
            { name: '8-15 dias', value: 28 },
            { name: '16-23 dias', value: 25 },
            { name: '24-30 dias', value: 15 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Gerente', 'Tipo Cartão', 'Valor', 'Vencimento', 'Dias Restantes'],
      tableData: Array.from({ length: 40 }, () => {
        const dias = Math.floor(Math.random() * 30) + 1;
        return [
          getRandom(cooperados),
          gerarCPF(),
          getRandom(agencias),
          getRandom(gerentes),
          getRandom(tiposCartao),
          gerarValor(200, 8000),
          gerarData(),
          `${dias} dias`
        ];
      })
    };
  }

  // Faturas Pagas
  if (type === 'faturas-pagas') {
    return {
      subtitle: 'Histórico de faturas pagas no período com análise de pontualidade',
      charts: [
        {
          title: 'Evolução de Pagamentos',
          type: 'line',
          data: Array.from({ length: 30 }, (_, i) => ({
            name: `Dia ${i + 1}`,
            value: Math.floor(400 + Math.random() * 200)
          }))
        },
        {
          title: 'Forma de Pagamento',
          type: 'pie',
          data: [
            { name: 'Débito Automático', value: 68 },
            { name: 'Boleto', value: 18 },
            { name: 'PIX', value: 10 },
            { name: 'Outros', value: 4 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Valor', 'Vencimento', 'Pagamento', 'Forma', 'Status'],
      tableData: Array.from({ length: 40 }, () => [
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        gerarValor(200, 7000),
        gerarData(),
        gerarData(),
        getRandom(['Débito Automático', 'Boleto', 'PIX']),
        getRandom(['Pago no Prazo', 'Pago com Atraso'])
      ])
    };
  }

  // Faturas Vencidas
  if (type === 'faturas-vencidas') {
    return {
      subtitle: 'Faturas vencidas e não pagas requerendo ação de cobrança',
      charts: [
        {
          title: 'Por Dias de Atraso',
          type: 'bar',
          data: [
            { name: '1-15 dias', value: 287 },
            { name: '16-30 dias', value: 218 },
            { name: '31-60 dias', value: 142 },
            { name: '61-90 dias', value: 77 }
          ]
        },
        {
          title: 'Por Tipo de Cartão',
          type: 'pie',
          data: [
            { name: 'Essencial', value: 42 },
            { name: 'Gold', value: 35 },
            { name: 'Platinum', value: 18 },
            { name: 'Black', value: 5 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Gerente', 'Valor', 'Vencimento', 'Dias Atraso', 'Status'],
      tableData: Array.from({ length: 40 }, () => {
        const dias = Math.floor(Math.random() * 90) + 1;
        return [
          getRandom(cooperados),
          gerarCPF(),
          getRandom(agencias),
          getRandom(gerentes),
          gerarValor(300, 6000),
          gerarData(),
          `${dias} dias`,
          dias < 30 ? 'Cobrança Leve' : dias < 60 ? 'Cobrança Ativa' : 'Cobrança Judicial'
        ];
      })
    };
  }

  // Cooperados com Cartão Ativo
  if (type === 'cooperados-ativos') {
    return {
      subtitle: 'Base de cooperados com pelo menos um cartão ativo e em uso',
      charts: [
        {
          title: 'Por Tipo de Cartão',
          type: 'bar',
          data: [
            { name: 'Essencial', value: 7847 },
            { name: 'Gold', value: 6524 },
            { name: 'Platinum', value: 3128 },
            { name: 'Black', value: 1243 }
          ]
        },
        {
          title: 'Por Frequência de Uso',
          type: 'pie',
          data: [
            { name: 'Uso Diário', value: 28 },
            { name: 'Uso Semanal', value: 35 },
            { name: 'Uso Mensal', value: 24 },
            { name: 'Uso Esporádico', value: 13 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Gerente', 'Tipo Cartão', 'Bandeira', 'Ativo Desde', 'Últ. Transação'],
      tableData: Array.from({ length: 40 }, () => [
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        getRandom(gerentes),
        getRandom(tiposCartao),
        getRandom(bandeiras),
        gerarData(),
        gerarData()
      ])
    };
  }

  // Novos Cartões Emitidos
  if (type === 'novos-cartoes') {
    return {
      subtitle: 'Cartões emitidos no período com análise de produtos e canais',
      charts: [
        {
          title: 'Emissões por Semana',
          type: 'line',
          data: [
            { name: 'Sem 1', value: 287 },
            { name: 'Sem 2', value: 312 },
            { name: 'Sem 3', value: 324 },
            { name: 'Sem 4', value: 324 }
          ]
        },
        {
          title: 'Canal de Solicitação',
          type: 'pie',
          data: [
            { name: 'App Mobile', value: 52 },
            { name: 'Internet Banking', value: 28 },
            { name: 'Agência', value: 15 },
            { name: 'Telefone', value: 5 }
          ]
        }
      ],
      tableColumns: ['Data Emissão', 'Cooperado', 'CPF', 'Agência', 'Tipo Cartão', 'Bandeira', 'Canal', 'Status'],
      tableData: Array.from({ length: 40 }, () => [
        gerarData(),
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        getRandom(tiposCartao),
        getRandom(bandeiras),
        getRandom(['App Mobile', 'Internet Banking', 'Agência', 'Telefone']),
        getRandom(['Produzido', 'Em Trânsito', 'Entregue', 'Ativado'])
      ])
    };
  }

  // Oportunidades em Aberto
  if (type === 'oportunidades-abertas') {
    return {
      subtitle: 'Cooperados sem cartão representando oportunidades de negócio',
      charts: [
        {
          title: 'Por Faixa de Renda',
          type: 'bar',
          data: [
            { name: 'Até R$3K', value: 524 },
            { name: 'R$3K-5K', value: 687 },
            { name: 'R$5K-10K', value: 428 },
            { name: 'Acima R$10K', value: 208 }
          ]
        },
        {
          title: 'Por Tempo de Cooperado',
          type: 'pie',
          data: [
            { name: 'Até 1 ano', value: 18 },
            { name: '1-3 anos', value: 32 },
            { name: '3-5 anos', value: 28 },
            { name: 'Acima 5 anos', value: 22 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Gerente', 'Tempo Cooperado', 'Renda', 'Score', 'Produto Sugerido'],
      tableData: Array.from({ length: 40 }, () => [
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        getRandom(gerentes),
        `${Math.floor(Math.random() * 10) + 1} anos`,
        gerarValor(2000, 15000),
        String(Math.floor(Math.random() * 300) + 600),
        getRandom(tiposCartao)
      ])
    };
  }

  // Propensão a Upgrade
  if (type === 'propensao-upgrade') {
    return {
      subtitle: 'Cooperados elegíveis para upgrade de categoria de cartão',
      charts: [
        {
          title: 'Upgrades Sugeridos',
          type: 'bar',
          data: [
            { name: 'Essencial→Gold', value: 1247 },
            { name: 'Gold→Platinum', value: 847 },
            { name: 'Platinum→Black', value: 254 }
          ]
        },
        {
          title: 'Por Score de Propensão',
          type: 'pie',
          data: [
            { name: 'Alta (80-100%)', value: 38 },
            { name: 'Média (60-79%)', value: 42 },
            { name: 'Baixa (40-59%)', value: 20 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Cartão Atual', 'Upgrade Para', 'Score Propensão', 'Renda', 'Uso Médio'],
      tableData: Array.from({ length: 40 }, () => {
        const cartoes = ['Essencial', 'Gold', 'Platinum'];
        const atual = getRandom(cartoes.slice(0, 2));
        const upgrade = atual === 'Essencial' ? 'Gold' : atual === 'Gold' ? 'Platinum' : 'Black';
        return [
          getRandom(cooperados),
          gerarCPF(),
          getRandom(agencias),
          atual,
          upgrade,
          `${Math.floor(Math.random() * 40) + 60}%`,
          gerarValor(5000, 20000),
          gerarValor(2000, 8000)
        ];
      })
    };
  }

  // Wallets Cadastradas
  if (type === 'wallets-cadastradas') {
    return {
      subtitle: 'Cartões cadastrados em wallets digitais por tipo e uso',
      charts: [
        {
          title: 'Evolução Mensal',
          type: 'line',
          data: [
            { name: 'Jun', value: 5200 },
            { name: 'Jul', value: 5500 },
            { name: 'Ago', value: 5750 },
            { name: 'Set', value: 5950 },
            { name: 'Out', value: 6100 },
            { name: 'Nov', value: 6248 }
          ]
        },
        {
          title: 'Distribuição por Wallet',
          type: 'pie',
          data: [
            { name: 'Google Pay', value: 48 },
            { name: 'Apple Pay', value: 45 },
            { name: 'Samsung Pay', value: 7 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Tipo Cartão', 'Wallet', 'Data Cadastro', 'Status', 'Últ. Uso', 'Transações'],
      tableData: Array.from({ length: 40 }, () => [
        getRandom(cooperados),
        gerarCPF(),
        getRandom(tiposCartao),
        getRandom(['Apple Pay', 'Google Pay', 'Samsung Pay']),
        gerarData(),
        getRandom(['Ativo', 'Inativo']),
        gerarData(),
        String(Math.floor(Math.random() * 50) + 1)
      ])
    };
  }

  // Chargebacks
  if (type === 'chargebacks') {
    return {
      subtitle: 'Transações contestadas por cooperados (estornos)',
      charts: [
        {
          title: 'Por Motivo',
          type: 'bar',
          data: [
            { name: 'Não Reconhecida', value: 18 },
            { name: 'Produto Diferente', value: 12 },
            { name: 'Não Recebido', value: 9 },
            { name: 'Duplicada', value: 5 },
            { name: 'Outros', value: 3 }
          ]
        },
        {
          title: 'Por Status',
          type: 'pie',
          data: [
            { name: 'Em Análise', value: 55 },
            { name: 'Aprovado', value: 30 },
            { name: 'Negado', value: 15 }
          ]
        }
      ],
      tableColumns: ['Data', 'Cooperado', 'CPF', 'Valor', 'Estabelecimento', 'Motivo', 'Status', 'Prazo'],
      tableData: Array.from({ length: 40 }, () => [
        gerarData(),
        getRandom(cooperados),
        gerarCPF(),
        gerarValor(100, 5000),
        getRandom(['Loja Online XYZ', 'Marketplace ABC', 'Restaurante DEF', 'E-commerce GHI', 'Posto JKL']),
        getRandom(['Não Reconhecida', 'Produto Diferente', 'Não Recebido', 'Duplicada', 'Fraude']),
        getRandom(['Em Análise', 'Aprovado', 'Negado']),
        `${Math.floor(Math.random() * 30) + 1} dias`
      ])
    };
  }

  // Serviço de Seguro
  if (type === 'servico-seguro') {
    return {
      subtitle: 'Cooperados com seguro de proteção do cartão contratado',
      charts: [
        {
          title: 'Adesões por Mês',
          type: 'line',
          data: [
            { name: 'Jun', value: 5200 },
            { name: 'Jul', value: 5400 },
            { name: 'Ago', value: 5550 },
            { name: 'Set', value: 5680 },
            { name: 'Out', value: 5780 },
            { name: 'Nov', value: 5847 }
          ]
        },
        {
          title: 'Por Tipo de Plano',
          type: 'pie',
          data: [
            { name: 'Básico', value: 52 },
            { name: 'Intermediário', value: 35 },
            { name: 'Premium', value: 13 }
          ]
        }
      ],
      tableColumns: ['Cooperado', 'CPF', 'Agência', 'Tipo Cartão', 'Plano Seguro', 'Mensalidade', 'Adesão', 'Status'],
      tableData: Array.from({ length: 40 }, () => [
        getRandom(cooperados),
        gerarCPF(),
        getRandom(agencias),
        getRandom(tiposCartao),
        getRandom(['Básico', 'Intermediário', 'Premium']),
        gerarValor(15, 50),
        gerarData(),
        'Ativo'
      ])
    };
  }

  // Sala VIP - Acessos
  if (type === 'acessos-mes') {
    return {
      subtitle: 'Acessos a salas VIP de aeroportos no período',
      charts: [
        {
          title: 'Acessos por Semana',
          type: 'bar',
          data: [
            { name: 'Sem 1', value: 187 },
            { name: 'Sem 2', value: 214 },
            { name: 'Sem 3', value: 221 },
            { name: 'Sem 4', value: 225 }
          ]
        },
        {
          title: 'Top 5 Aeroportos',
          type: 'pie',
          data: [
            { name: 'GRU', value: 32 },
            { name: 'CGH', value: 18 },
            { name: 'GIG', value: 15 },
            { name: 'BSB', value: 12 },
            { name: 'Outros', value: 23 }
          ]
        }
      ],
      tableColumns: ['Data', 'Cooperado', 'CPF', 'Tipo Cartão', 'Aeroporto', 'Sala', 'Horário', 'Custo'],
      tableData: Array.from({ length: 40 }, () => [
        gerarData(),
        getRandom(cooperados),
        gerarCPF(),
        getRandom(['Platinum', 'Black']),
        getRandom(['GRU', 'CGH', 'GIG', 'BSB', 'VCP', 'SDU', 'CNF']),
        getRandom(['Mastercard Lounge', 'Visa Lounge', 'Priority Pass', 'Lounge VIP']),
        `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        'R$ 184,50'
      ])
    };
  }

  // Gestão de Contestações - Registros Abertos
  if (type === 'registros-abertos') {
    return {
      subtitle: 'Contestações de transações em análise',
      charts: [
        {
          title: 'Por Tempo em Análise',
          type: 'bar',
          data: [
            { name: '0-5 dias', value: 98 },
            { name: '6-10 dias', value: 87 },
            { name: '11-15 dias', value: 64 },
            { name: '16-20 dias', value: 35 }
          ]
        },
        {
          title: 'Por Valor Contestado',
          type: 'pie',
          data: [
            { name: 'Até R$500', value: 42 },
            { name: 'R$500-1K', value: 28 },
            { name: 'R$1K-3K', value: 20 },
            { name: 'Acima R$3K', value: 10 }
          ]
        }
      ],
      tableColumns: ['Protocolo', 'Data', 'Cooperado', 'CPF', 'Valor', 'Motivo', 'Dias Análise', 'Analista'],
      tableData: Array.from({ length: 40 }, () => [
        `CONT-${Math.floor(Math.random() * 100000)}`,
        gerarData(),
        getRandom(cooperados),
        gerarCPF(),
        gerarValor(200, 5000),
        getRandom(['Não reconhece', 'Duplicada', 'Valor incorreto', 'Produto não recebido', 'Fraude']),
        `${Math.floor(Math.random() * 20) + 1} dias`,
        getRandom(['Ana Silva', 'Carlos Lima', 'Fernanda Costa', 'João Santos', 'Maria Oliveira'])
      ])
    };
  }

  // Padrão genérico para outros tipos
  return {
    subtitle: 'Análise detalhada dos dados selecionados',
    charts: [
      {
        title: 'Evolução no Período',
        type: 'line',
        data: Array.from({ length: 7 }, (_, i) => ({
          name: `Dia ${i + 1}`,
          value: Math.floor(50 + Math.random() * 100)
        }))
      },
      {
        title: 'Distribuição',
        type: 'bar',
        data: [
          { name: 'Categoria A', value: 35 },
          { name: 'Categoria B', value: 28 },
          { name: 'Categoria C', value: 22 },
          { name: 'Categoria D', value: 15 }
        ]
      }
    ],
    tableColumns: ['Cooperado', 'CPF', 'Agência', 'Gerente', 'Tipo Cartão', 'Valor', 'Data', 'Status'],
    tableData: Array.from({ length: 30 }, () => [
      getRandom(cooperados),
      gerarCPF(),
      getRandom(agencias),
      getRandom(gerentes),
      getRandom(tiposCartao),
      gerarValor(100, 5000),
      gerarData(),
      getRandom(status)
    ])
  };
}

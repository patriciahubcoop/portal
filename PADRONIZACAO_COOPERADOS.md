# Padronização de Cooperados - Resumo

## Problemas Identificados

### 1. Cooperados Duplicados em Diferentes Cooperativas

#### Ana Beatriz Silva
- **Coopsul** (CORRETO): CPF `34567890123`, PA 11, Conta `34567-8`
- **CoopCred** (REMOVER): CPF `01234567890`, PA Centro
  - Arquivos afetados:
    - `/components/pages/Faturas.tsx` (linha ~220)
    - `/components/pages/GestaoCartoes.tsx` (linha ~164, ~214)

#### Carlos Eduardo Souza  
- **CoopTech** (CORRETO): CPF `23456789012`, PA 07, Conta `23456-7`
- **CoopCred** (REMOVER): CPF `12345678901`, PA Norte
  - Arquivos afetados:
    - `/components/pages/Faturas.tsx` (linha ~235)

#### Maria Oliveira
- **Coopsul** (CORRETO): CPF `56789012345`, PA 12, Conta `56789-0`
- **CoopCred** (REMOVER): CPF `23456789012`, PA Norte
  - Arquivos afetados:
    - `/components/pages/Faturas.tsx` (linha ~247)

### 2. CPFs Conflitantes

- **Fernanda Lima Santos**: CPF `12345678901` usado em vários lugares - OK
- **Aline Ferreira**: Estava usando CPF `12345678902`, alterado para `33445566778`

## Solução Implementada

### Arquivo Central Criado
- `/utils/cooperadosData.ts` - Contém mapeamento único de todos os cooperados

### Regras de Padronização

1. **Cada cooperado pertence a APENAS UMA cooperativa**
2. **Cada cooperado tem UM ÚNICO CPF válido**
3. **Não há duplicação de nomes entre cooperativas**

## Distribuição por Cooperativa

### CoopTech (8 cooperados)
- Fernanda Lima Santos - CPF: 12345678901, PA 06
- Carlos Eduardo Souza - CPF: 23456789012, PA 07
- João Pedro Costa - CPF: 45678901234, PA 08
- Lucas Fernandes - CPF: 98765432109, PA 07
- Ricardo Mendes - CPF: 67890123456, PA 06
- Beatriz Santos - CPF: 11223344556, PA 08
- Felipe Cardoso - CPF: 22334455667, PA 06
- Aline Ferreira - CPF: 33445566778, PA 07
- Tatiana Ferreira - CPF: 44556677889, PA 08

### Coopsul (6 cooperados)
- Ana Beatriz Silva - CPF: 34567890123, PA 11
- Maria Oliveira - CPF: 56789012345, PA 12
- Juliana Rocha - CPF: 66778899001, PA 11
- Gabriel Costa Lima - CPF: 77889900112, PA 12
- Renata Almeida - CPF: 88990011223, PA 11
- Priscila Costa - CPF: 99001122334, PA 12

### CoopCred (10 cooperados)
- Roberto Silva Costa - CPF: 78901234567, PA Centro
- Patricia Santos Lima - CPF: 89012345678, PA Centro
- Marcos Oliveira Souza - CPF: 90123456789, PA Centro
- Anderson Pereira - CPF: 01234567890, PA Norte
- Camila Rodrigues - CPF: 11111222233, PA Norte
- Ricardo Mendes Alves - CPF: 22222333344, PA Centro
- Larissa Martins - CPF: 33333444455, PA Centro
- Thiago Barbosa - CPF: 44444555566, PA Norte
- Vanessa Lima - CPF: 55555666677, PA Centro
- Gustavo Ribeiro - CPF: 66666777788, PA Centro

### CredAgro (3 cooperados)
- Diego Souza Nunes - CPF: 12312312312, PA 04
- Bruno Nascimento - CPF: 32132132132, PA 04
- Rafael Santos - CPF: 45645645645, PA 04

## Arquivos que Precisam de Correção

### Alta Prioridade
1. `/components/pages/Faturas.tsx`
   - Remover duplicatas de Ana Beatriz Silva (CoopCred)
   - Remover duplicatas de Carlos Eduardo Souza (CoopCred)
   - Remover duplicatas de Maria Oliveira (CoopCred)

2. `/components/pages/GestaoCartoes.tsx`
   - Atualizar allCards (linhas ~63-198)
   - Atualizar allDeliveries (linhas ~213-241)
   - Remover Ana Beatriz Silva da CoopCred

3. `/components/pages/CarteirasDigitais.tsx`
   - Verificar e padronizar CPFs

4. `/components/pages/GestaoCooperados.tsx`
   - Padronizar lista de cooperados

### Baixa Prioridade  
- `/components/pages/FaturaDetalhes.tsx` - Apenas mock de exemplo

## Próximos Passos

1. ✅ Criar arquivo central `/utils/cooperadosData.ts`
2. ⏳ Atualizar arquivo `/components/pages/Faturas.tsx`
3. ⏳ Atualizar arquivo `/components/pages/GestaoCartoes.tsx`
4. ⏳ Atualizar arquivo `/components/pages/CarteirasDigitais.tsx`
5. ⏳ Atualizar arquivo `/components/pages/GestaoCooperados.tsx`
6. ⏳ Verificar outros arquivos com dados de cooperados

## Comandos de Verificação

```bash
# Buscar Ana Beatriz Silva
grep -r "Ana Beatriz Silva" components/pages/

# Buscar Carlos Eduardo Souza  
grep -r "Carlos Eduardo Souza" components/pages/

# Buscar Maria Oliveira
grep -r "Maria Oliveira" components/pages/
```
